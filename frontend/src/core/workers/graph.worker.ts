import { Implicit3DSolver, setWasmMemory } from '@/core/solvers/3DSolver';
import { Implicit2DSolver } from '@/core/solvers/Implicit2DSolver';
import initWasm from '../../../public/wasm/engine';

// Max time spent meshing between event-loop yields; bounds how long a superseded job keeps running
const YIELD_INTERVAL_MS = 16;
// Latest job received; any running 3D job with a different id aborts at its next yield
let activeJobId = 0;

const wasmUrl = new URL('/wasm/engine/engine_bg.wasm', self.location.origin).href;
const wasmContainer: Promise<void> = initWasm(wasmUrl).then((wasm) => {
  setWasmMemory(wasm.memory);
});

const post = (message: unknown, transfer: Transferable[] = []) =>
  (self as unknown as Worker).postMessage(message, transfer);

const yieldToEventLoop = () => new Promise((resolve) => setTimeout(resolve, 0));

async function solve3D(jobId: number, expression: string, bounds: any) {
  if (jobId !== activeJobId) return;

  const solver = new Implicit3DSolver(expression);
  try {
    let lastYield = performance.now();
    for (const chunk of solver.solveChunks(bounds)) {
      if (chunk) {
        post({ type: '3D_CHUNK', jobId, data: chunk }, [
          chunk.verticePositions.buffer,
          chunk.normals.buffer,
          chunk.indices.buffer,
        ]);
      }
      if (performance.now() - lastYield < YIELD_INTERVAL_MS) continue;
      await yieldToEventLoop();
      lastYield = performance.now();
      if (jobId !== activeJobId) return; // superseded by a newer request
    }
    post({ type: '3D_DONE', jobId });
  } finally {
    solver.free();
  }
}

async function solve2D(jobId: number, expression: string, bounds: any, zoom: number) {
  const solver = new Implicit2DSolver(expression);
  try {
    const { segments, leaves, truncated } = solver.solve(bounds, zoom);
    post({ type: '2D', jobId, data: { segments, leaves, truncated } }, [
      segments.buffer,
      leaves.buffer,
    ]);
  } finally {
    solver.free();
  }
}

self.onmessage = async (event: MessageEvent) => {
  const { jobId, definition: expression, is3D, bounds, zoom } = event.data;
  activeJobId = jobId;

  try {
    await wasmContainer;
    if (jobId !== activeJobId) return; // superseded by a newer request

    if (is3D) {
      await solve3D(jobId, expression, bounds);
    } else {
      await solve2D(jobId, expression, bounds, zoom);
    }
  } catch (error) {
    post({ type: 'ERROR', jobId, error });
  }
};
