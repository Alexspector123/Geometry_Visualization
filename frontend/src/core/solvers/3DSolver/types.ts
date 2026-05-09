// types.ts
import { OctreeNode } from '@/core/algorithms';

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface Bounds {
  minX: number;
  minY: number;
  minZ: number;
  initialSize: number;
}

export interface IntersectionData {
  p: Vector3;
  n: Vector3;
}

export interface LeafData {
  node: OctreeNode;
  vertex: Vector3;
  normal: Vector3;
  vertexIndex: number;
}

export interface SurroundingLeaf {
  vIdx: number;
  center: Vector3;
  vertex: Vector3;
  normal: Vector3;
}

export interface EdgeEntry {
  midPoint: Vector3;
  axis: number;
  surroundingLeaves: SurroundingLeaf[];
}

export const EDGE_TABLE = [
  [0, 1],
  [1, 3],
  [3, 2],
  [2, 0], // Bottom edges
  [4, 5],
  [5, 7],
  [7, 6],
  [6, 4], // Top edges
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7], // Vertical edges
];
