export interface IMeshData {
  verticePositions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
}

export interface IMeshChunk extends IMeshData {
  chunkIndex: number;
}

// How a 3D implicit surface's material renders: filled | edges only
export type GraphDisplayMode = 'solid' | 'wireframe';
