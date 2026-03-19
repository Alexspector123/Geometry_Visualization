import { customMath } from '@/util/math';
import * as THREE from 'three';
import { Meshing } from '../algorithms/Meshing';
import { QuadNode } from '../algorithms/Quadtree';

export class ImplicitSolver {
  private compiledF: any;

  constructor(expression: string) {
    const ast = customMath.parse(expression);
    this.compiledF = ast.compile();
  }
  solve(bounds: { minX: number; minY: number; initialSize: number }, zoom: number) {
    const lines: [THREE.Vector3, THREE.Vector3][] = [];

    const { minX, minY, initialSize } = bounds;

    const root = new QuadNode(minX, minY, initialSize, 0);

    const processNode = (node: QuadNode) => {
      // IA Checking
      if (!node.shouldSubdivide(this.compiledF)) return;

      if (node.depth > 10 || node.size * zoom < 2) {
        this.handleMarchingSquare(node.x, node.y, node.size, lines, node);
        return;
      }

      const children = node.subdivide();
      for (const child of children) {
        processNode(child);
      }
    };

    processNode(root);
    return { lines, root: { ...root, compiledF: this.compiledF } };
  }

  private handleMarchingSquare(x: number, y: number, s: number, lines: any[], node: QuadNode) {
    const evalAt = (px: number, py: number) => {
      const val = this.compiledF.evaluate({ x: px, y: py });
      return typeof val === 'number' ? val : (val.min + val.max) / 2;
    };

    const values = [
      evalAt(x, y), // v0: BL
      evalAt(x + s, y), // v1: BR
      evalAt(x + s, y + s), // v2: TR
      evalAt(x, y + s), // v3: TL
    ];

    Meshing.marchingSquare(values, x, y, s, lines);
  }
}
