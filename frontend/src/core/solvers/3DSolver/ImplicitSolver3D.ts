// Implicit3DSolver.ts
import { OctreeNode } from '@/core/algorithms';
import { Interval, IntervalStatus } from '@/core/math';
import { IMeshData } from '../../algorithms/Meshing';
import { ImplicitEvaluator } from './ImplicitEvaluator';
import { QEFSolver } from './QEFSolver';
import {
  Bounds,
  EDGE_TABLE,
  EdgeEntry,
  IntersectionData,
  LeafData,
  SurroundingLeaf,
  Vector3,
} from './types';

export class Implicit3DSolver {
  private evaluator: ImplicitEvaluator;

  constructor(expression: string) {
    this.evaluator = new ImplicitEvaluator(expression);
  }

  public solve(bounds: Bounds, targetDepth: number = 7): IMeshData {
    const root = new OctreeNode(bounds.minX, bounds.minY, bounds.minZ, bounds.initialSize, 0);
    const leaves: OctreeNode[] = [];

    this.subdivideOctree(root, targetDepth, leaves);

    const vertices: number[] = [];
    const normals: number[] = [];
    const leafDataSet: LeafData[] = [];

    let vertexIndex = 0;

    for (const leaf of leaves) {
      const vertex = this.calculateNodeVertex(leaf);
      if (vertex) {
        const normal = this.evaluator.calculateNormal(vertex.x, vertex.y, vertex.z);

        leafDataSet.push({ node: leaf, vertex, normal, vertexIndex });
        vertices.push(vertex.x, vertex.y, vertex.z);
        normals.push(normal.x, normal.y, normal.z);

        vertexIndex++;
      }
    }

    const indices = this.generateMesh(leafDataSet, bounds, targetDepth);

    return {
      verticePositions: new Float32Array(vertices),
      normals: new Float32Array(normals),
      indices: new Uint32Array(indices),
    };
  }

  private subdivideOctree(node: OctreeNode, targetDepth: number, leaves: OctreeNode[]): void {
    const evaluation = this.evaluator.evaluateInterval(
      { x: node.x, y: node.y, z: node.z },
      node.size,
    );

    if (this.isIntervalEmpty(evaluation)) return;

    if (node.depth >= targetDepth) {
      node.isLeaf = true;
      leaves.push(node);
      return;
    }

    for (const child of node.subdivide()) {
      this.subdivideOctree(child, targetDepth, leaves);
    }
  }

  private isIntervalEmpty(val: Interval | number): boolean {
    if (val && val instanceof Interval) {
      return val.status === IntervalStatus.UNDEFINED || val.min > 0 || val.max < 0;
    }
    return typeof val === 'number' && (isNaN(val) || val !== 0);
  }

  private getCubeCorners(
    x: number,
    y: number,
    z: number,
    size: number,
  ): { coords: Vector3[]; values: number[] } {
    const coords: Vector3[] = [
      { x, y, z },
      { x: x + size, y, z },
      { x, y: y + size, z },
      { x: x + size, y: y + size, z },
      { x, y, z: z + size },
      { x: x + size, y, z: z + size },
      { x, y: y + size, z: z + size },
      { x: x + size, y: y + size, z: z + size },
    ];
    const values = coords.map((c) => this.evaluator.evaluatePoint(c.x, c.y, c.z));
    return { coords, values };
  }

  private calculateNodeVertex(node: OctreeNode): Vector3 | null {
    const evaluation = this.evaluator.evaluateInterval(
      { x: node.x, y: node.y, z: node.z },
      node.size,
    );
    if (evaluation instanceof Interval && evaluation.status === IntervalStatus.DISCONTINUOUS) {
      return null;
    }
    const { coords, values } = this.getCubeCorners(node.x, node.y, node.z, node.size);
    const intersections: IntersectionData[] = [];

    for (const [idx1, idx2] of EDGE_TABLE) {
      const v1 = values[idx1];
      const v2 = values[idx2];

      if (v1 * v2 <= 0) {
        const p = this.evaluator.findIntersectionBinary(coords[idx1], coords[idx2], v1);
        const n = this.evaluator.calculateNormal(p.x, p.y, p.z);
        intersections.push({ p, n });
      }
    }

    if (intersections.length === 0) return null;

    return QEFSolver.solve(intersections, { x: node.x, y: node.y, z: node.z }, node.size);
  }

  private generateMesh(leafDataSet: LeafData[], bounds: Bounds, targetDepth: number): number[] {
    const edgeMap = this.groupLeavesBySharedEdges(leafDataSet, bounds, targetDepth);
    return this.triangulatePolygons(edgeMap);
  }

  private groupLeavesBySharedEdges(
    leafDataSet: LeafData[],
    bounds: Bounds,
    targetDepth: number,
  ): Map<number, EdgeEntry> {
    const edgeMap = new Map<number, EdgeEntry>();

    for (const data of leafDataSet) {
      const { node, vertex, normal, vertexIndex } = data;
      const { coords, values } = this.getCubeCorners(node.x, node.y, node.z, node.size);

      const center: Vector3 = {
        x: node.x + node.size * 0.5,
        y: node.y + node.size * 0.5,
        z: node.z + node.size * 0.5,
      };

      for (const [idx1, idx2] of EDGE_TABLE) {
        if (values[idx1] * values[idx2] <= 0) {
          const p1 = coords[idx1];
          const p2 = coords[idx2];
          const minCoords = {
            x: Math.min(p1.x, p2.x),
            y: Math.min(p1.y, p2.y),
            z: Math.min(p1.z, p2.z),
          };
          const axis = p1.x !== p2.x ? 0 : p1.y !== p2.y ? 1 : 2;

          const hashKey = this.hashEdge(minCoords, axis, bounds, targetDepth);

          if (!edgeMap.has(hashKey)) {
            edgeMap.set(hashKey, {
              midPoint: { x: (p1.x + p2.x) * 0.5, y: (p1.y + p2.y) * 0.5, z: (p1.z + p2.z) * 0.5 },
              axis,
              surroundingLeaves: [],
            });
          }
          edgeMap
            .get(hashKey)!
            .surroundingLeaves.push({ vIdx: vertexIndex, center, vertex, normal });
        }
      }
    }
    return edgeMap;
  }

  private triangulatePolygons(edgeMap: Map<number, EdgeEntry>): number[] {
    const indices: number[] = [];

    for (const { midPoint, axis, surroundingLeaves: nodes } of edgeMap.values()) {
      if (nodes.length < 3) continue;

      this.sortNodesAroundAxis(nodes, midPoint, axis);

      const p0 = nodes[0],
        p1 = nodes[1],
        p2 = nodes[2];
      const faceNormal = this.calculateFaceNormal(p0.vertex, p1.vertex, p2.vertex);
      const dotProduct =
        faceNormal.x * p0.normal.x + faceNormal.y * p0.normal.y + faceNormal.z * p0.normal.z;

      if (dotProduct < 0) {
        nodes.reverse();
      }

      indices.push(nodes[0].vIdx, nodes[1].vIdx, nodes[2].vIdx);
      if (nodes.length >= 4) {
        indices.push(nodes[0].vIdx, nodes[2].vIdx, nodes[3].vIdx);
      }
    }
    return indices;
  }

  private sortNodesAroundAxis(nodes: SurroundingLeaf[], midPoint: Vector3, axis: number): void {
    nodes.sort((a, b) => {
      if (axis === 0)
        return (
          Math.atan2(a.center.z - midPoint.z, a.center.y - midPoint.y) -
          Math.atan2(b.center.z - midPoint.z, b.center.y - midPoint.y)
        );
      if (axis === 1)
        return (
          Math.atan2(a.center.x - midPoint.x, a.center.z - midPoint.z) -
          Math.atan2(b.center.x - midPoint.x, b.center.z - midPoint.z)
        );
      return (
        Math.atan2(a.center.y - midPoint.y, a.center.x - midPoint.x) -
        Math.atan2(b.center.y - midPoint.y, b.center.x - midPoint.x)
      );
    });
  }

  private calculateFaceNormal(v0: Vector3, v1: Vector3, v2: Vector3): Vector3 {
    const edge1 = { x: v1.x - v0.x, y: v1.y - v0.y, z: v1.z - v0.z };
    const edge2 = { x: v2.x - v0.x, y: v2.y - v0.y, z: v2.z - v0.z };
    return {
      x: edge1.y * edge2.z - edge1.z * edge2.y,
      y: edge1.z * edge2.x - edge1.x * edge2.z,
      z: edge1.x * edge2.y - edge1.y * edge2.x,
    };
  }

  private hashEdge(minCoords: Vector3, axis: number, bounds: Bounds, targetDepth: number): number {
    const voxelSize = bounds.initialSize / (1 << targetDepth);
    const ix = Math.max(0, Math.round((minCoords.x - bounds.minX) / voxelSize));
    const iy = Math.max(0, Math.round((minCoords.y - bounds.minY) / voxelSize));
    const iz = Math.max(0, Math.round((minCoords.z - bounds.minZ) / voxelSize));
    return axis + iz * 4 + iy * 4096 + ix * 4194304;
  }
}
