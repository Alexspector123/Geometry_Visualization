import { Interval } from '@/core/math/Interval';
import { hitManager } from '@/features/plotting-tool/hit/HitTestManager';
import { InteractionContext } from '@/interface';
import * as THREE from 'three';
import { snapToGrid } from './snap';

export interface IRawQuadNode {
  x: number;
  y: number;
  size: number;
  children?: IRawQuadNode[];
  compiledF?: any;
  segments?: [THREE.Vector3, THREE.Vector3][];
}

export interface IRawOctreeNode {
  x: number;
  y: number;
  z: number;
  size: number;
  children?: IRawOctreeNode[];
  compiledF?: any;
  segments?: [THREE.Vector3, THREE.Vector3][];
}

export const findLeafQuad = (node: IRawQuadNode, tx: number, ty: number): IRawQuadNode | null => {
  if (tx < node.x || tx > node.x + node.size || ty < node.y || ty > node.y + node.size) {
    return null;
  }
  if (!node.children || node.children.length === 0) {
    return node;
  }
  for (const child of node.children) {
    const found = findLeafQuad(child, tx, ty);
    if (found) return found;
  }
  return null;
};

export const findLeafOctree = (
  node: IRawOctreeNode,
  tx: number,
  ty: number,
  tz: number,
): IRawOctreeNode | null => {
  if (
    tx < node.x ||
    tx > node.x + node.size ||
    ty < node.y ||
    ty > node.y + node.size ||
    tz < node.z ||
    tz > node.z + node.size
  ) {
    return null;
  }
  if (!node.children || node.children.length === 0) {
    return node;
  }
  for (const child of node.children) {
    const found = findLeafOctree(child, tx, ty, tz);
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

export const getSmartPoint = (ctx: InteractionContext, threshold: number) => {
  const { point, data } = ctx;

  const hit = hitManager.hit({
    point: point,
    threshold: threshold / data.zoom,
    quadtrees: data.quadtrees,
    zoom: data.zoom,
    elements: data.elements,
  });

  if (hit?.data) {
    return { pos: { x: hit.data.x, y: hit.data.y, z: 0 }, hit };
  }

  const gx = snapToGrid(point.x, data.gridStep);
  const gy = snapToGrid(point.y, data.gridStep);
  const distToGrid = Math.hypot(point.x - gx, point.y - gy);

  if (distToGrid < threshold / data.zoom) {
    return { pos: { x: gx, y: gy, z: 0 }, hit: null };
  }

  return {
    pos: { x: Math.round(point.x * 100) / 100, y: Math.round(point.y * 100) / 100, z: 0 },
    hit: null,
  };
};
