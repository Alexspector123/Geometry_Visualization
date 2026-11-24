import { Interval } from '@/core/math/Interval';
import { InteractionContext } from '@/interface';
import * as THREE from 'three';
import { snapToGrid } from './snap';

export interface IRawQuadNode {
  x: number;
  y: number;
  size: number;
  children?: IRawQuadNode[];
  segments?: [THREE.Vector3, THREE.Vector3][];
}

export interface IRawOctreeNode {
  x: number;
  y: number;
  z: number;
  size: number;
  children?: IRawOctreeNode[];
  segments?: [THREE.Vector3, THREE.Vector3][];
}

export const findLeafRaw = (node: IRawQuadNode, tx: number, ty: number): IRawQuadNode | null => {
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

export interface IClosestOnSegment {
  x: number;
  y: number;
  distanceSq: number;
}

export const closestPointOnSegment = (
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): IClosestOnSegment => {
  const dx = bx - ax;
  const dy = by - ay;
  const segmentLengthSquared = dx * dx + dy * dy;

  let projectionRatio =
    segmentLengthSquared > 0 ? ((px - ax) * dx + (py - ay) * dy) / segmentLengthSquared : 0;
  projectionRatio = projectionRatio < 0 ? 0 : projectionRatio > 1 ? 1 : projectionRatio;

  const x = ax + projectionRatio * dx;
  const y = ay + projectionRatio * dy;
  return { x, y, distanceSq: (px - x) * (px - x) + (py - y) * (py - y) };
};

export const getSmartPoint = (ctx: InteractionContext) => {
  const { point, data, hit, pickRadius } = ctx;

  if (hit?.data) {
    return { pos: { x: hit.data.x, y: hit.data.y, z: hit.data.z ?? 0 }, hit };
  }

  const gx = snapToGrid(point.x, data.gridStep);
  const gy = snapToGrid(point.y, data.gridStep);

  if (Math.hypot(point.x - gx, point.y - gy) < pickRadius) {
    return { pos: { x: gx, y: gy, z: 0 }, hit: null };
  }

  return {
    pos: { x: snapToGrid(point.x, 0.01), y: snapToGrid(point.y, 0.01), z: 0 },
    hit: null,
  };
};
