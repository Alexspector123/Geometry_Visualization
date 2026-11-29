export interface IMeshData {
  verticePositions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
}

export interface IMeshChunk extends IMeshData {
  chunkIndex: number;
}
