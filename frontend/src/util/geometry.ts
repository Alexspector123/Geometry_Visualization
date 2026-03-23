import { Interval } from '@/core/math/Interval';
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
