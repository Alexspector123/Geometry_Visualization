import { customMath } from '@/util/math';
import * as THREE from 'three';
import { OctreeNode } from '../algorithms/Octree';
import { Interval } from '../math/Interval';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface MeshData {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const MAX_DEPTH = 6;
const BISECT_STEPS = 10; // more steps = sharper intersections
const NORMAL_H = 0.001;
const PREC = 1e5;

// 12 edges of a unit cube as pairs of corner indices
// Corners: 0=(0,0,0) 1=(1,0,0) 2=(1,1,0) 3=(0,1,0)
//          4=(0,0,1) 5=(1,0,1) 6=(1,1,1) 7=(0,1,1)
const EDGE_PAIRS: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0], // bottom face (z=0)
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 4], // top face    (z=1)
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7], // verticals
];

// For each of the 12 edges, the 4 neighbouring cells (in local offsets)
// that share that edge. Used in generateFaces.
// Offset convention: the 4 cells sharing an axis-aligned edge differ
// in the two axes perpendicular to that edge.
//
// Edge axis X (edges 0,1,2,3,8,9,10,11 that run along X):
//   neighbours differ in Y and Z
// Edge axis Y: neighbours differ in X and Z
// Edge axis Z: neighbours differ in X and Y
//
// We encode axis per edge so generateFaces can look up neighbours.
const EDGE_AXIS: ('x' | 'y' | 'z')[] = [
  'x',
  'y',
  'x',
  'y', // bottom
  'x',
  'y',
  'x',
  'y', // top
  'z',
  'z',
  'z',
  'z', // verticals
];

// ─── Solver ───────────────────────────────────────────────────────────────────
export class Implicit3DSolver {
  private compiledF: any;
  private compiledGrad: { x: any; y: any; z: any } | null = null;

  constructor(expression: string) {
    const ast = customMath.parse(expression);
    this.compiledF = ast.compile();
    try {
      this.compiledGrad = {
        x: customMath.derivative(ast, 'x').compile(),
        y: customMath.derivative(ast, 'y').compile(),
        z: customMath.derivative(ast, 'z').compile(),
      };
    } catch {
      this.compiledGrad = null;
    }
  }

  // ── Public entry point ───────────────────────────────────────────────────
  solve(bounds: { minX: number; minY: number; minZ: number; initialSize: number }): MeshData {
    const positions: number[] = [];
    const normals: number[] = [];
    const indices: number[] = [];

    // nodeKey → vertex index in positions[]
    const nodeToVertex = new Map<string, number>();
    const leafNodes: OctreeNode[] = [];

    // ── Pass 1: build octree, generate one vertex per active leaf ──────────
    const root = new OctreeNode(bounds.minX, bounds.minY, bounds.minZ, bounds.initialSize, 0);
    this.traceNode(root, positions, normals, nodeToVertex, leafNodes);

    // ── Pass 2: connect vertices into faces ────────────────────────────────
    this.generateFaces(leafNodes, nodeToVertex, indices);

    return {
      positions: new Float32Array(positions),
      normals: new Float32Array(normals),
      indices: new Uint32Array(indices),
    };
  }

  // ── Octree traversal ─────────────────────────────────────────────────────
  private traceNode(
    node: OctreeNode,
    positions: number[],
    normals: number[],
    map: Map<string, number>,
    leaves: OctreeNode[],
  ): void {
    // Interval arithmetic prune
    const { x, y, z } = node.getIntervals();
    const res = this.compiledF.evaluate({ x, y, z });
    const lo = res instanceof Interval ? res.min : res;
    const hi = res instanceof Interval ? res.max : res;
    if (lo > 0 || hi < 0) return; // no zero crossing

    if (node.depth >= MAX_DEPTH) {
      const vIdx = this.generateVertex(node, positions, normals);
      if (vIdx !== null) {
        map.set(nodeKey(node), vIdx);
        leaves.push(node);
      }
      return;
    }

    node.subdivide().forEach((child) => this.traceNode(child, positions, normals, map, leaves));
  }

  // ── Vertex generation (mass-point of edge intersections) ─────────────────
  private generateVertex(node: OctreeNode, positions: number[], normals: number[]): number | null {
    const { x, y, z, size: s } = node;

    const corners = buildCorners(x, y, z, s);
    // Evaluate f at all 8 corners once — reused for every edge
    const vals = corners.map((c) => this.evalAt(c.x, c.y, c.z));

    const crossings: THREE.Vector3[] = [];
    for (const [i, j] of EDGE_PAIRS) {
      const signI = vals[i] >= 0;
      const signJ = vals[j] >= 0;

      if (signI != signJ) {
        if (vals[i] === 0) crossings.push(corners[i].clone());
        else if (vals[j] === 0) crossings.push(corners[j].clone());
        else {
          const p = this.bisect(corners[i], vals[i], corners[j], vals[j]);
          if (p) crossings.push(p);
        }
      }
    }

    // Mass point (centroid of crossings)
    const avg = new THREE.Vector3();
    if (crossings.length === 0) {
      // Cell is active but no clear edge crossing — use cell centre as fallback
      avg.set(x + s * 0.5, y + s * 0.5, z + s * 0.5);
    } else {
      crossings.forEach((p) => avg.add(p));
      avg.divideScalar(crossings.length);
    }

    const idx = positions.length / 3;
    positions.push(avg.x, avg.y, avg.z);

    const n = this.gradient(avg.x, avg.y, avg.z);
    normals.push(n[0], n[1], n[2]);

    return idx;
  }

  // ── Face generation ───────────────────────────────────────────────────────
  // For every active leaf node, check 3 edges emanating from its min-corner
  // along +X, +Y, +Z. If the edge has a sign change, the 4 cells sharing
  // that edge produce one quad. This covers every internal edge exactly once.
  private generateFaces(
    leaves: OctreeNode[],
    nodeMap: Map<string, number>,
    indices: number[],
  ): void {
    for (const node of leaves) {
      const { x, y, z, size: s } = node;

      const v000 = this.evalAt(x, y, z);
      const v100 = this.evalAt(x + s, y, z);
      const v010 = this.evalAt(x, y + s, z);
      const v001 = this.evalAt(x, y, z + s);

      const sign000 = v000 >= 0; // Coi 0 là dương

      // Edge +X
      if (sign000 !== v100 >= 0) {
        const flip = sign000;
        const ids = [
          nodeMap.get(getK(x, y, z, s)),
          nodeMap.get(getK(x, y - s, z, s)),
          nodeMap.get(getK(x, y - s, z - s, s)),
          nodeMap.get(getK(x, y, z - s, s)),
        ];
        pushQuad(indices, ids, flip);
      }

      // Edge +Y
      if (sign000 !== v010 >= 0) {
        const flip = !sign000; // Đảo lại so với logic cũ của bạn
        const ids = [
          nodeMap.get(getK(x, y, z, s)),
          nodeMap.get(getK(x, y, z - s, s)),
          nodeMap.get(getK(x - s, y, z - s, s)),
          nodeMap.get(getK(x - s, y, z, s)),
        ];
        pushQuad(indices, ids, flip);
      }

      // Edge +Z
      if (sign000 !== v001 >= 0) {
        const flip = sign000;
        const ids = [
          nodeMap.get(getK(x, y, z, s)),
          nodeMap.get(getK(x - s, y, z, s)),
          nodeMap.get(getK(x - s, y - s, z, s)),
          nodeMap.get(getK(x, y - s, z, s)),
        ];
        pushQuad(indices, ids, flip);
      }
    }
  }

  // ── Math helpers ──────────────────────────────────────────────────────────
  private evalAt(x: number, y: number, z: number): number {
    const res = this.compiledF.evaluate({ x, y, z });
    return res instanceof Interval ? (res.min + res.max) * 0.5 : (res as number);
  }

  // Bisection with pre-evaluated endpoint values (saves 2 evalAt calls)
  private bisect(a: THREE.Vector3, va: number, b: THREE.Vector3, vb: number): THREE.Vector3 | null {
    let la = a.clone(),
      lb = b.clone();
    let lva = va,
      lvb = vb;
    for (let i = 0; i < BISECT_STEPS; i++) {
      const mid = la.clone().add(lb).multiplyScalar(0.5);
      const vm = this.evalAt(mid.x, mid.y, mid.z);
      if (lva * vm <= 0) {
        lb.copy(mid);
        lvb = vm;
      } else {
        la.copy(mid);
        lva = vm;
      }
    }
    return la.add(lb).multiplyScalar(0.5);
  }

  private gradient(x: number, y: number, z: number): [number, number, number] {
    let nx: number, ny: number, nz: number;

    if (this.compiledGrad) {
      const scope = { x, y, z };
      nx = this.compiledGrad.x.evaluate(scope);
      ny = this.compiledGrad.y.evaluate(scope);
      nz = this.compiledGrad.z.evaluate(scope);
    } else {
      // Finite differences — fixed typo from original (was h+h for z)
      const h = NORMAL_H;
      nx = (this.evalAt(x + h, y, z) - this.evalAt(x - h, y, z)) / (2 * h);
      ny = (this.evalAt(x, y + h, z) - this.evalAt(x, y - h, z)) / (2 * h);
      nz = (this.evalAt(x, y, z + h) - this.evalAt(x, y, z - h)) / (2 * h);
    }

    const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    return [nx / len, ny / len, nz / len];
  }
}

// ─── Pure helpers (module-level, no closure overhead) ────────────────────────
function buildCorners(x: number, y: number, z: number, s: number): THREE.Vector3[] {
  return [
    new THREE.Vector3(x, y, z),
    new THREE.Vector3(x + s, y, z),
    new THREE.Vector3(x + s, y + s, z),
    new THREE.Vector3(x, y + s, z),
    new THREE.Vector3(x, y, z + s),
    new THREE.Vector3(x + s, y, z + s),
    new THREE.Vector3(x + s, y + s, z + s),
    new THREE.Vector3(x, y + s, z + s),
  ];
}

function nodeKey(node: OctreeNode): string {
  return getK(node.x, node.y, node.z, node.size);
}

function getK(x: number, y: number, z: number, s: number): string {
  // Bằng cách chia cho s và làm tròn, ta được một lưới tọa độ số nguyên (0, 1, 2, 3...)
  // Rất an toàn và loại bỏ 100% sai số dấu phẩy động
  const ix = Math.round(x / s);
  const iy = Math.round(y / s);
  const iz = Math.round(z / s);

  // +0 và -0 trong JS có thể gây lỗi string, nên ta khử -0
  const clean = (v: number) => (v === 0 ? 0 : v);

  return `${clean(ix)}_${clean(iy)}_${clean(iz)}_${Math.round(s * 10000)}`;
}

function pushQuad(indices: number[], ids: (number | undefined)[], flip: boolean): void {
  // Need all 4 neighbours to exist
  if (ids.some((id) => id === undefined)) return;
  const [a, b, c, d] = ids as number[];
  if (flip) {
    indices.push(a, b, c, a, c, d);
  } else {
    indices.push(a, c, b, a, d, c);
  }
}
