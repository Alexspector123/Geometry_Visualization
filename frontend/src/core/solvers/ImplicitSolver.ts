import { customMath } from '@/util/math';
import * as THREE from 'three';
import { Meshing } from '../algorithms/Meshing';
import { QuadNode } from '../algorithms/Quadtree';
import { Interval, IntervalStatus } from '../math';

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

      const xInt = new Interval(node.x, node.x + node.size);
      const yInt = new Interval(node.y, node.y + node.size);
      const res = this.compiledF.evaluate({ x: xInt, y: yInt });
      if (res instanceof Interval && res.status === IntervalStatus.UNDEFINED) return;

      if (node.depth > 12 || node.size * zoom < 2) {
        this.handleMarchingSquare(node.x, node.y, node.size, lines);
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

  private handleMarchingSquare(x: number, y: number, s: number, lines: any[]) {
    // Hàm eval trả về số thực chuẩn xác
    const evalAt = (px: number, py: number) => {
      const res = this.compiledF.evaluate({ x: px, y: py });
      return typeof res === 'number' ? res : (res.min + res.max) / 2;
    };

    const v = [
      evalAt(x, y), // v0: BL
      evalAt(x + s, y), // v1: BR
      evalAt(x + s, y + s), // v2: TR
      evalAt(x, y + s), // v3: TL
    ];

    // MẢNG GIÁ TRỊ MỚI ĐỂ GỬI VÀO MARCHING SQUARE
    const safeValues = [...v];

    // PHƯƠNG PHÁP: EDGE-INTERVAL VALIDATION
    // Kiểm tra 4 cạnh của ô vuông
    const edges = [
      { p1: [x, y], p2: [x + s, y], i1: 0, i2: 1 }, // Bottom
      { p1: [x + s, y], p2: [x + s, y + s], i1: 1, i2: 2 }, // Right
      { p1: [x + s, y + s], p2: [x, y + s], i1: 2, i2: 3 }, // Top
      { p1: [x, y + s], p2: [x, y], i1: 3, i2: 0 }, // Left
    ];

    for (const edge of edges) {
      if (v[edge.i1] * v[edge.i2] < 0) {
        // Nếu cạnh đổi dấu, dùng IA để kiểm tra tính liên tục của chính cạnh đó
        const edgeX = new Interval(edge.p1[0], edge.p2[0]);
        const edgeY = new Interval(edge.p1[1], edge.p2[1]);
        const edgeRes = this.compiledF.evaluate({ x: edgeX, y: edgeY });

        if (edgeRes instanceof Interval && edgeRes.status === IntervalStatus.DISCONTINUOUS) {
          // PHÁT HIỆN TIỆM CẬN: ÉP CẢ 2 ĐẦU CẠNH VỀ CÙNG 1 DẤU ĐỂ KHÔNG SINH ĐƯỜNG NỐI
          // Điều này triệt tiêu đường sọc dọc tại x=0 của 1/x và tan(x)
          safeValues[edge.i1] = safeValues[edge.i2];
        }
      }
    }

    Meshing.marchingSquare(safeValues, x, y, s, lines);
  }
}
