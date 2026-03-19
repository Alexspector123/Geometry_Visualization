import { Interval } from '@/core/math/Interval';
import { InteractionContext } from '@/interface/Tool';
import * as THREE from 'three';

export interface RawQuadNode {
  x: number;
  y: number;
  size: number;
  children?: RawQuadNode[];
  compiledF?: any;
  segments?: [THREE.Vector3, THREE.Vector3][];
}

export const findLeafRaw = (node: RawQuadNode, tx: number, ty: number): RawQuadNode | null => {
  if (tx < node.x || tx > node.x + node.size || ty < node.y || ty > node.y + node.size) {
    return null;
  }
  if (!node.children || node.children.length === 0) {
    return node;
  }
  for (const child of node.children) {
    const found = findLeafRaw(child, tx, ty);
    if (found) return found;
  }
  return null;
};

export const subdivisionSolve = (
  compiledF: any,
  rect: { x: number; y: number; size: number },
  iterations: number = 15,
): { x: number; y: number } => {
  let current = { ...rect };

  for (let i = 0; i < iterations; i++) {
    const s = current.size / 2;
    const subRects = [
      { x: current.x, y: current.y }, // BL
      { x: current.x + s, y: current.y }, // BR
      { x: current.x, y: current.y + s }, // TL
      { x: current.x + s, y: current.y + s }, // TR
    ];

    let foundSub = false;
    for (const r of subRects) {
      const xI = new Interval(r.x, r.x + s);
      const yI = new Interval(r.y, r.y + s);

      try {
        const res = compiledF.evaluate({ x: xI, y: yI });
        if (res.min <= 0 && res.max >= 0) {
          current = { ...r, size: s };
          foundSub = true;
          break;
        }
      } catch (e) {
        continue;
      }
    }
    if (!foundSub) break;
  }

  return {
    x: current.x + current.size / 2,
    y: current.y + current.size / 2,
  };
};

export function getClosestPointOnSegment(p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3) {
  const pa = new THREE.Vector3().subVectors(p, a);
  const ba = new THREE.Vector3().subVectors(b, a);
  const h = Math.max(0, Math.min(1, pa.dot(ba) / ba.dot(ba)));
  return new THREE.Vector3().addVectors(a, ba.multiplyScalar(h));
}

export interface HitResult {
  type: 'POINT' | 'GRAPH' | 'LINE' | 'NONE';
  id?: string;
  label?: string;
  x: number;
  y: number;
}

export const identifyHitTarget = (ctx: InteractionContext, iterations = 15): HitResult => {
  const { point, data } = ctx;
  const { elements, quadtrees, zoom, gridStep } = data;
  const threshold = 12 / (zoom || 40);

  // 1. Kiểm tra Point (Ưu tiên cao nhất)
  for (const el of elements.values()) {
    if (el.type === 'POINT') {
      const p = el.params;
      if (Math.hypot(point.x - p.x, point.y - p.y) < threshold) {
        return { type: 'POINT', id: el.id, label: el.label, x: p.x, y: p.y };
      }
    }
  }

  // 2. Kiểm tra Graph (Quadtree + Subdivision)
  for (const [id, root] of Object.entries(quadtrees)) {
    const leaf = findLeafRaw(root as any, point.x, point.y);
    if (leaf) {
      const precise = subdivisionSolve((root as any).compiledF, leaf, iterations);
      if (Math.hypot(point.x - precise.x, point.y - precise.y) < threshold) {
        const el = elements.get(id);
        return { type: 'GRAPH', id, label: el?.label, x: precise.x, y: precise.y };
      }
    }
  }

  // 3. Kiểm tra Line (Distance to Line)
  for (const el of elements.values()) {
    if (el.type === 'LINE') {
      const { a, b, c } = el.params;
      const dist = Math.abs(a * point.x + b * point.y + c) / Math.sqrt(a * a + b * b);
      if (dist < threshold) {
        // Tính hình chiếu để snap chuẩn lên đường thẳng
        const d = a * a + b * b;
        const px = (b * (b * point.x - a * point.y) - a * c) / d;
        const py = (a * (a * point.y - b * point.x) - b * c) / d;
        return { type: 'LINE', id: el.id, label: el.label, x: px, y: py };
      }
    }
  }

  // 4. Kiểm tra Snap to Grid
  const gx = Math.round(point.x / gridStep) * gridStep;
  const gy = Math.round(point.y / gridStep) * gridStep;
  if (Math.hypot(point.x - gx, point.y - gy) < threshold) {
    return { type: 'NONE', x: gx, y: gy };
  }

  // 5. Không trúng gì (Free point)
  return { type: 'NONE', x: point.x, y: point.y };
};
