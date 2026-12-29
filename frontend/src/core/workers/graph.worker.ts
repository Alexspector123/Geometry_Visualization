import { Implicit2DSolver } from '@/core/solvers/2DSolver/Implicit2DSolver';
import { Implicit3DSolver } from '@/core/solvers/3DSolver';
import initWasm from '../../../public/wasm/engine';
import { setWasmMemory } from '../solvers/wasmMemory';

// Max time spent meshing between event-loop yields; bounds how long a superseded job keeps running
const YIELD_INTERVAL_MS = 16;

// Prints one line per finished 3D job, for calibrating BUDGET_MS on the target machine
const LOG_DEPTH = process.env.NODE_ENV !== 'production';

interface ISolveRequest {
  kind: 'SOLVE';
  jobId: number;
  ownerId: string;
  definition: string;
  is3D: boolean;
  bounds: any;
  zoom: number;
}

interface IDisposeRequest {
  kind: 'DISPOSE';
  ownerId: string;
}

type Request = ISolveRequest | IDisposeRequest;

interface IDisposable {
  free(): void;
}

const wasmUrl = new URL('/wasm/engine/engine_bg.wasm', self.location.origin).href;
const wasmReady: Promise<void> = initWasm(wasmUrl).then(
  (wasm) => setWasmMemory(wasm.memory),
  (error) => {
    console.error('graph.worker: WASM init failed', wasmUrl, error);
    throw error;
  },
);

const post = (message: unknown, transfer: Transferable[] = []) =>
  (self as unknown as Worker).postMessage(message, transfer);

const yieldToEventLoop = () => new Promise((resolve) => setTimeout(resolve, 0));

const round = (ms: number): number => Math.round(ms * 10) / 10;

class SolverCache<T extends IDisposable> {
  private entries = new Map<string, { expression: string; solver: T }>();

  constructor(private readonly create: (expression: string) => T) {}

  get(ownerId: string, expression: string): T {
    const entry = this.entries.get(ownerId);
    if (entry) {
      if (entry.expression === expression) return entry.solver;
      this.entries.delete(ownerId);
      entry.solver.free();
    }

    const solver = this.create(expression);
    this.entries.set(ownerId, { expression, solver });
    return solver;
  }

  release(ownerId: string): void {
    const entry = this.entries.get(ownerId);
    this.entries.delete(ownerId);
    entry?.solver.free();
  }
}

const solvers2D = new SolverCache((expression) => new Implicit2DSolver(expression));
const solvers3D = new SolverCache((expression) => new Implicit3DSolver(expression));

// Latest job per owner; a running 3D job aborts at its next yield once superseded
const activeJobByOwner = new Map<string, number>();
const queue: ISolveRequest[] = [];
let draining = false;

const isCurrent = (request: ISolveRequest) =>
  activeJobByOwner.get(request.ownerId) === request.jobId;

function solve2D(request: ISolveRequest): void {
  const solver = solvers2D.get(request.ownerId, request.definition);
  const { segments, truncated } = solver.solve(request.bounds, request.zoom);

  post({ type: '2D', jobId: request.jobId, data: { segments, truncated } }, [segments.buffer]);
}

async function solve3D(request: ISolveRequest): Promise<void> {
  const solver = solvers3D.get(request.ownerId, request.definition);
  const chunks = solver.solveChunks(request.bounds);
  // Meshing time only: the clock runs across next(), not across the yields or the posts
  let meshMs = 0;
  let lastYield = performance.now();

  for (;;) {
    const enteredAt = performance.now();
    const step = chunks.next();
    meshMs += performance.now() - enteredAt;
    if (step.done) break;

    const chunk = step.value;
    if (chunk) {
      post({ type: '3D_CHUNK', jobId: request.jobId, data: chunk }, [
        chunk.verticePositions.buffer,
        chunk.normals.buffer,
        chunk.indices.buffer,
      ]);
    }
    if (performance.now() - lastYield < YIELD_INTERVAL_MS) continue;

    await yieldToEventLoop();
    lastYield = performance.now();
    if (!isCurrent(request)) return; // superseded by a newer request
  }

  // Only a job that ran to the end says what this machine can sustain
  const plan = solver.lastPlan;
  const solveMs = Math.max(0, meshMs - (plan?.probeTotalMs ?? 0));
  solver.reportJobCost(solveMs);

  if (LOG_DEPTH && plan && !plan.empty) {
    console.info('3D solve', {
      expr: request.definition,
      depth: plan.depth,
      effectiveProbeDepth: plan.effectiveProbeDepth,
      probeMs: round(plan.probeMs),
      predictedMs: round(plan.predictedMs),
      solveMs: round(solveMs),
      tris: plan.triangles,
      estimatedBytes: plan.estimatedBytes,
      probeReused: plan.probeReused,
      truncated: solver.truncated,
    });
  }
  post({ type: '3D_DONE', jobId: request.jobId });
}

async function drain(): Promise<void> {
  if (draining) return;
  draining = true;

  try {
    await wasmReady;

    for (let request = queue.shift(); request; request = queue.shift()) {
      if (!isCurrent(request)) continue;

      try {
        if (request.is3D) {
          await solve3D(request);
        } else {
          solve2D(request);
        }
      } catch (error) {
        post({ type: 'ERROR', jobId: request.jobId, error: String(error) });
      }
    }
  } finally {
    draining = false;
  }
}

function enqueue(request: ISolveRequest): void {
  // A newer request for the same owner makes its queued ones obsolete
  for (let i = queue.length - 1; i >= 0; i--) {
    if (queue[i].ownerId === request.ownerId) queue.splice(i, 1);
  }
  queue.push(request);
  activeJobByOwner.set(request.ownerId, request.jobId);

  void drain();
}

self.onmessage = (event: MessageEvent<Request>) => {
  const request = event.data;

  if (request.kind === 'DISPOSE') {
    activeJobByOwner.delete(request.ownerId);
    solvers2D.release(request.ownerId);
    solvers3D.release(request.ownerId);
    return;
  }
  enqueue(request);
};
