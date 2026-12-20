import { IMeshChunk } from '@/interface/Meshing';
import { WasmMesher } from '../../../../public/wasm/engine/engine';
import { getWasmMemory } from '../wasmMemory';
import { Bounds } from './types';

const MIN_CHUNKS_PER_AXIS = 4;
// Upper bound on a chunk's edge in cells
const MAX_CHUNK_SPAN = 128;
const MIN_TARGET_DEPTH = Math.log2(MIN_CHUNKS_PER_AXIS);
const MAX_DEPTH = 10;
// Hard cap on streamed vertices per job (~48MB of pos+normal data)
const MAX_VERTICES = 2_000_000;

// Cheap first pass that sizes the real one: 32^3 cells, buffers never copied out
const PROBE_DEPTH = 5;
// A surface quadruples its triangles per depth level (area / voxel^2)
const TRIANGLES_PER_LEVEL = 4;

// Triangles one job may mesh
const MIN_BUDGET = 25_000;
const SLOW_JOB_MS = 350;
let triangleBudget = 100_000;

// Called once per finished job
export const reportJobCost = (elapsedMs: number, truncated: boolean): void => {
  const scale = truncated ? 0.5 : elapsedMs > SLOW_JOB_MS ? 0.75 : 1;
  if (scale === 1) return;
  triangleBudget = Math.max(MIN_BUDGET, Math.round(triangleBudget * scale));
};

export { setWasmMemory } from '../wasmMemory';

export class Implicit3DSolver {
  private mesher: WasmMesher;
  // Whether the last solveChunks() run stopped at MAX_VERTICES
  public truncated = false;

  constructor(expression: string) {
    getWasmMemory();
    this.mesher = new WasmMesher(expression);
  }

  // Yields one entry per chunk (null when the chunk has no surface) so callers can yield between chunks
  public *solveChunks(bounds: Bounds, targetDepth?: number): Generator<IMeshChunk | null> {
    const depth = targetDepth === undefined ? this.pickDepth(bounds) : clamp(targetDepth);
    const cells = 1 << depth;
    const chunksPerAxis = Math.max(MIN_CHUNKS_PER_AXIS, cells / MAX_CHUNK_SPAN);
    const span = cells / chunksPerAxis;

    this.setGrid(bounds, depth);
    this.truncated = false;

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
            MAX_VERTICES - totalVertices,
          );
          const chunk = indexCount > 0 ? this.readChunk(chunkIndex, indexCount) : null;
          yield chunk;

          if (chunk) totalVertices += chunk.verticePositions.length / 3;
          if (this.mesher.truncated() || totalVertices >= MAX_VERTICES) {
            this.truncated = true;
            console.warn(
              `Implicit3DSolver: vertex budget (${MAX_VERTICES}) reached at depth ${depth}, mesh truncated.`,
            );
            return;
          }
        }
      }
    }
  }

  // Deepest grid whose triangle count still fits the budget
  private pickDepth(bounds: Bounds): number {
    this.setGrid(bounds, PROBE_DEPTH);
    let triangles = this.mesher.solve_chunk(0, 0, 0, 1 << PROBE_DEPTH, MAX_VERTICES) / 3;

    let depth = PROBE_DEPTH;
    while (
      depth < MAX_DEPTH &&
      triangles > 0 &&
      triangles * TRIANGLES_PER_LEVEL <= triangleBudget
    ) {
      depth += 1;
      triangles *= TRIANGLES_PER_LEVEL;
    }
    return depth;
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
  }
}

const clamp = (depth: number): number =>
  Math.min(MAX_DEPTH, Math.max(MIN_TARGET_DEPTH, Math.floor(depth)));
