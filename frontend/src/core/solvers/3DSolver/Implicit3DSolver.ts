import { WasmMesher } from '../../../../public/wasm/engine/engine';
import { IMeshChunk } from '../../algorithms/Meshing';
import { Bounds } from './types';

export const DEFAULT_TARGET_DEPTH = 10;
const MIN_CHUNKS_PER_AXIS = 4;
// Upper bound on a chunk's edge in cells
const MAX_CHUNK_SPAN = 128;
const MIN_TARGET_DEPTH = Math.log2(MIN_CHUNKS_PER_AXIS);
// Hard cap on streamed vertices per job (~48MB of pos+normal data)
const MAX_VERTICES = 2_000_000;

let wasmMemory: WebAssembly.Memory | null = null;

export const setWasmMemory = (memory: WebAssembly.Memory): void => {
  wasmMemory = memory;
};

export class Implicit3DSolver {
  private mesher: WasmMesher;

  constructor(expression: string) {
    if (!wasmMemory) {
      throw new Error('Wasm memory not initialized. Call setWasmMemory() first.');
    }
    this.mesher = new WasmMesher(expression);
  }

  // Yields one entry per chunk (null when the chunk has no surface) so callers can yield between chunks
  public *solveChunks(
    bounds: Bounds,
    targetDepth: number = bounds.targetDepth ?? DEFAULT_TARGET_DEPTH,
  ): Generator<IMeshChunk | null> {
    const depth = Math.max(MIN_TARGET_DEPTH, Math.floor(targetDepth));
    const cells = 1 << depth;
    const chunksPerAxis = Math.max(MIN_CHUNKS_PER_AXIS, cells / MAX_CHUNK_SPAN);
    const span = cells / chunksPerAxis;
    this.mesher.set_grid(bounds.minX, bounds.minY, bounds.minZ, bounds.initialSize, depth);

    let totalVertices = 0;
    for (let cz = 0; cz < chunksPerAxis; cz++) {
      for (let cy = 0; cy < chunksPerAxis; cy++) {
        for (let cx = 0; cx < chunksPerAxis; cx++) {
          const chunkIndex = cx + chunksPerAxis * (cy + chunksPerAxis * cz);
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
            console.warn(
              `Implicit3DSolver: vertex budget (${MAX_VERTICES}) reached, mesh truncated.`,
            );
            return;
          }
        }
      }
    }
  }

  private readChunk(chunkIndex: number, indexCount: number): IMeshChunk {
    const buffer = wasmMemory!.buffer;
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
