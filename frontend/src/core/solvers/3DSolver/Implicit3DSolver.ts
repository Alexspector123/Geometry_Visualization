import { IMeshChunk } from '@/interface/Meshing';
import { WasmEvaluator, WasmMesher } from '../../../../public/wasm/engine';
import { getWasmMemory } from '../wasmMemory';
import { Bounds } from './types';

const COMPONENTS_PER_VEC3 = 3;
const BYTES_PER_VERTEX = COMPONENTS_PER_VEC3 * Float32Array.BYTES_PER_ELEMENT * 2; // pos + normal
const BYTES_PER_TRIANGLE = COMPONENTS_PER_VEC3 * Uint32Array.BYTES_PER_ELEMENT;

export interface ISolverConfig {
  grid: {
    minDepth: number;
    maxDepth: number;
    // Shallow grids mesh as one chunk: no seam vertices, one pooled GPU slot
    singleChunkDepth: number;
    chunksPerAxis: number;
    maxChunkSpan: number;
    // Hard OOM safety cap (~48MB pos+normal + ~24MB indices), far above target transfer size
    maxVertices: number;
  };
  probe: {
    // Must stay <= grid.singleChunkDepth so a reused probe stays a single chunk
    initialDepth: number;
    retryDepth: number;
    minTriangles: number;
    retryBudgetShare: number;
    // Worker clocks resolve to ~100us; floor extrapolation denominator
    minMs: number;
    smoothing: number;
  };
  budget: {
    // Provisional: calibrate from the dev log on the target machine
    targetMs: number;
    // Soft limit so cheap-but-excessively-dense meshes stay out
    maxTransferBytes: number;
    costPerLevel: number;
    // Dense surfaces can grow up to ~4.45x triangles per level
    growthSafety: number;
  };
  scale: {
    slowFactor: number;
    trim: number;
    recover: number;
    min: number;
    max: number;
    fastJobsToRecover: number;
  };
}

export const DEFAULT_SOLVER_CONFIG: ISolverConfig = {
  grid: {
    minDepth: 4,
    maxDepth: 10,
    // Chunk layout. Shallow grids mesh as one chunk
    singleChunkDepth: 5,
    chunksPerAxis: 4,
    maxChunkSpan: 128,
    maxVertices: 2_000_000,
  },
  probe: {
    // Cheap first pass that sizes the real one: 16^3 cells, buffers reused when the pick stays here
    initialDepth: 4,
    retryDepth: 5,
    minTriangles: 500,
    retryBudgetShare: 0.25,
    // Worker clocks resolve to ~100us
    minMs: 0.2,
    // Weight of the newest probe in the running average, per probe depth
    smoothing: 0.5,
  },
  budget: {
    // Time one job may spend meshing
    targetMs: 1100,
    // Bytes one job may stream
    maxTransferBytes: 14 * 1024 * 1024,
    // A surface quadruples its cells per depth level (area / voxel^2)
    costPerLevel: 4,
    // Triangles grow up to 4.45x per level on dense surfaces, so round size estimates up
    growthSafety: 1.15,
  },
  scale: {
    // How far past its prediction a job may run before the budget is trimmed
    slowFactor: 2,
    trim: 0.75,
    recover: 1.25,
    min: 0.5,
    max: 1,
    fastJobsToRecover: 3,
  },
};

// What the last job chose, and why. Read by the worker for the calibration log
export interface IDepthPlan {
  depth: number;
  // Depth the prediction was extrapolated from: probe.initialDepth, or probe.retryDepth after a re-probe
  effectiveProbeDepth: number;
  probeMs: number;
  // The final probe's own reading, before smoothing and before the minMs floor. Dev log only:
  // nothing extrapolates from it, so it shows what this machine measured on this job alone
  rawProbeMs: number;
  predictedMs: number;
  estimatedBytes: number;
  probeTriangles: number;
  // Total probe time, including a re-probe. The worker subtracts it to get solve-only time
  probeTotalMs: number;
  // The probe mesh was emitted as the result, so there was no separate solve pass
  probeReused: boolean;
  empty: boolean;
  triangles: number;
}

interface IProbeResult {
  depth: number;
  ms: number;
  // Same measurement before the minMs floor, carried through for the dev log
  rawMs: number;
  triangles: number;
  bytes: number;
}

const emptyPlan = (): IDepthPlan => ({
  depth: 0,
  effectiveProbeDepth: 0,
  probeMs: 0,
  rawProbeMs: 0,
  predictedMs: 0,
  estimatedBytes: 0,
  probeTriangles: 0,
  probeTotalMs: 0,
  probeReused: false,
  empty: true,
  triangles: 0,
});

export class Implicit3DSolver {
  private mesher: WasmMesher;
  // Interval bounds for the whole box, to tell an empty box from a surface too thin to see
  private evaluator: WasmEvaluator;
  private config: ISolverConfig;
  // Running average of probe time, keyed by the depth it was measured at
  private probeAverage = new Map<number, number>();
  private lastDepth: number | null = null;
  private pendingDepth: number | null = null;
  // Correction on budget.targetMs for this expression; only this solver's jobs move it
  private scale = 1;
  private fastJobs = 0;
  private plan: IDepthPlan | null = null;

  // Whether the last solveChunks() run stopped at grid.maxVertices
  public truncated = false;

  constructor(expression: string, config: ISolverConfig = DEFAULT_SOLVER_CONFIG) {
    getWasmMemory();
    this.mesher = new WasmMesher(expression);
    this.evaluator = new WasmEvaluator(expression);
    this.config = config;
    this.scale = config.scale.max;
  }

  public get lastPlan(): IDepthPlan | null {
    return this.plan;
  }

  // Yields one entry per chunk (null when the chunk has no surface) so callers can yield between chunks
  public *solveChunks(bounds: Bounds): Generator<IMeshChunk | null> {
    this.truncated = false;

    if (this.isEmptyBox(bounds)) {
      this.plan = emptyPlan();
      return;
    }

    const plan = this.pickDepth(bounds);
    this.plan = plan;

    // Stop the replaced jobs before the full mesh pass
    if (!plan.probeReused) yield null;

    // Reuse the probe mesh when it already matches the target depth
    if (plan.probeReused) {
      const indexCount = this.mesher.index_count();
      plan.triangles = indexCount / 3;
      this.truncated = this.mesher.truncated();
      yield indexCount > 0 ? this.readChunk(0, indexCount) : null;
      return;
    }

    const { grid } = this.config;
    const cells = 1 << plan.depth;
    const chunksPerAxis =
      plan.depth <= grid.singleChunkDepth
        ? 1
        : Math.max(grid.chunksPerAxis, cells / grid.maxChunkSpan);
    const span = cells / chunksPerAxis;

    this.setGrid(bounds, plan.depth);

    let totalVertices = 0;
    let chunkIndex = 0;
    for (let cz = 0; cz < chunksPerAxis; cz++) {
      for (let cy = 0; cy < chunksPerAxis; cy++) {
        for (let cx = 0; cx < chunksPerAxis; cx++, chunkIndex++) {
          const indexCount = this.mesher.solve_chunk(
            cx * span,
            cy * span,
            cz * span,
            span,
            grid.maxVertices - totalVertices,
          );
          const chunk = indexCount > 0 ? this.readChunk(chunkIndex, indexCount) : null;
          plan.triangles += indexCount / 3;
          yield chunk;

          if (chunk) totalVertices += chunk.verticePositions.length / 3;
          if (this.mesher.truncated() || totalVertices >= grid.maxVertices) {
            this.truncated = true;
            console.warn(
              `Implicit3DSolver: vertex budget (${grid.maxVertices}) reached at depth ${plan.depth}, mesh truncated.`,
            );
            return;
          }
        }
      }
    }
  }

  // Called once per finished job with the meshing time only (no probe, no yields, no posts)
  public reportJobCost(solveMs: number): void {
    const plan = this.plan;
    if (!plan || plan.empty) return;

    const { scale } = this.config;
    // Check truncated instead when a reused probe has no solve pass to compare
    const overran = !plan.probeReused && solveMs > plan.predictedMs * scale.slowFactor;
    if (this.truncated || overran) {
      this.scale = Math.max(scale.min, this.scale * scale.trim);
      this.fastJobs = 0;
      return;
    }

    this.fastJobs += 1;
    if (this.fastJobs >= scale.fastJobsToRecover) {
      this.fastJobs = 0;
      this.scale = Math.min(scale.max, this.scale * scale.recover);
    }
  }

  // True only when the interval bounds are finite and strictly exclude zero
  private isEmptyBox(bounds: Bounds): boolean {
    const { minX, minY, minZ, initialSize } = bounds;
    this.evaluator.eval_interval(
      minX,
      minX + initialSize,
      minY,
      minY + initialSize,
      minZ,
      minZ + initialSize,
    );
    const [min, max] = new Float64Array(
      getWasmMemory().buffer,
      this.evaluator.get_interval_result(),
      2,
    );
    return Number.isFinite(min) && Number.isFinite(max) && (min > 0 || max < 0);
  }

  // Deepest grid whose predicted time and size both fit the budget
  private pickDepth(bounds: Bounds): IDepthPlan {
    const { grid, probe, budget } = this.config;

    let result = this.runProbe(bounds, probe.initialDepth);
    let probeTotalMs = result.ms;

    if (
      result.triangles < probe.minTriangles &&
      result.ms * budget.costPerLevel <= budget.targetMs * probe.retryBudgetShare
    ) {
      const retry = this.runProbe(bounds, probe.retryDepth);
      probeTotalMs += retry.ms;
      result = retry;
    }

    const { depth: probeDepth, triangles, bytes } = result;
    const smoothed = this.smoothProbeMs(probeDepth, result.ms);
    const scaledBudget = budget.targetMs * this.scale;

    const msAt = (depth: number) => smoothed * budget.costPerLevel ** (depth - probeDepth);
    const bytesAt = (depth: number) =>
      bytes * budget.costPerLevel ** (depth - probeDepth) * budget.growthSafety;

    let depth = probeDepth;
    while (
      depth < grid.maxDepth &&
      msAt(depth + 1) <= scaledBudget &&
      bytesAt(depth + 1) <= budget.maxTransferBytes
    ) {
      depth += 1;
    }
    depth = this.steadyDepth(Math.max(grid.minDepth, depth));

    return {
      depth,
      effectiveProbeDepth: probeDepth,
      probeMs: smoothed,
      rawProbeMs: result.rawMs,
      predictedMs: msAt(depth),
      estimatedBytes: Math.round(bytesAt(depth)),
      probeTriangles: triangles,
      probeTotalMs,
      probeReused: depth === probeDepth,
      empty: false,
      triangles: 0,
    };
  }

  private runProbe(bounds: Bounds, depth: number): IProbeResult {
    this.setGrid(bounds, depth);
    const startedAt = performance.now();
    this.mesher.solve_chunk(0, 0, 0, 1 << depth, this.config.grid.maxVertices);
    const rawMs = performance.now() - startedAt;
    return {
      depth,
      ms: Math.max(this.config.probe.minMs, rawMs),
      rawMs,
      triangles: this.mesher.index_count() / 3,
      bytes: this.probeBytes(),
    };
  }

  // Estimate the bytes streamed by the probe mesh
  private probeBytes(): number {
    return (
      this.mesher.vertex_count() * BYTES_PER_VERTEX +
      (this.mesher.index_count() / 3) * BYTES_PER_TRIANGLE
    );
  }

  private smoothProbeMs(depth: number, probeMs: number): number {
    const previous = this.probeAverage.get(depth);
    const smoothed =
      previous === undefined
        ? probeMs
        : previous + (probeMs - previous) * this.config.probe.smoothing;
    this.probeAverage.set(depth, smoothed);
    return smoothed;
  }

  // Apply shallower depths (Require two consecutive picks before increasing depth)
  // Prevent budget-boundary fluctuations from causing mesh instability
  private steadyDepth(depth: number): number {
    if (this.lastDepth === null || depth <= this.lastDepth) {
      this.lastDepth = depth;
      this.pendingDepth = null;
      return depth;
    }
    if (this.pendingDepth === depth) {
      this.lastDepth = depth;
      this.pendingDepth = null;
      return depth;
    }
    this.pendingDepth = depth;
    return this.lastDepth;
  }

  private setGrid(bounds: Bounds, depth: number): void {
    this.mesher.set_grid(bounds.minX, bounds.minY, bounds.minZ, bounds.initialSize, depth);
  }

  private readChunk(chunkIndex: number, indexCount: number): IMeshChunk {
    const buffer = getWasmMemory().buffer;
    const floatCount = this.mesher.vertex_count() * 3;
    return {
      chunkIndex,
      verticePositions: new Float32Array(buffer, this.mesher.positions_ptr(), floatCount).slice(),
      normals: new Float32Array(buffer, this.mesher.normals_ptr(), floatCount).slice(),
      indices: new Uint32Array(buffer, this.mesher.indices_ptr(), indexCount).slice(),
    };
  }

  public free(): void {
    this.mesher.free();
    this.evaluator.free();
  }
}
