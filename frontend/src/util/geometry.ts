import type { IViewportData } from '@/components/common/grid/Grid';
import { InteractionContext } from '@/interface';
import { snapToGrid } from './snap';

type Point2D = { x: number; y: number };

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
    pos: {
      x: snapToGrid(point.x, 0.01),
      y: snapToGrid(point.y, 0.01),
      z: 0,
    },
    hit: null,
  };
};

/// Unit direction vector of a line from its params
export const lineDirectionFromParams = (params: any): { x: number; y: number } | null => {
  if (!params) return null;

  const { p1, p2, a, b } = params;

  if (p1 && p2) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy);
    return len > 0 ? { x: dx / len, y: dy / len } : null;
  }

  if (typeof a === 'number' && typeof b === 'number') {
    const len = Math.hypot(a, b);
    return len > 0 ? { x: -b / len, y: a / len } : null;
  }

  return null;
};

export const lineImplicitFromPoints = (
  p1: Point2D,
  p2: Point2D,
): { a: number; b: number; c: number } => ({
  a: p1.y - p2.y,
  b: p2.x - p1.x,
  c: p1.x * p2.y - p2.x * p1.y,
});

export const clipLineToViewport = (
  a: number,
  b: number,
  c: number,
  viewport: IViewportData | null | undefined,
): [Point2D, Point2D] | null => {
  if (!viewport) return null;

  const { minX, minY } = viewport;
  const maxX = viewport.maxX ?? minX;
  const maxY = viewport.maxY ?? minY;

  const pts: Point2D[] = [];

  if (Math.abs(b) > 0.0001) {
    const y1 = (-c - a * minX) / b;
    if (y1 >= minY && y1 <= maxY) pts.push({ x: minX, y: y1 });
    const y2 = (-c - a * maxX) / b;
    if (y2 >= minY && y2 <= maxY) pts.push({ x: maxX, y: y2 });
  }
  if (Math.abs(a) > 0.0001) {
    const x1 = (-c - b * minY) / a;
    if (x1 >= minX && x1 <= maxX) pts.push({ x: x1, y: minY });
    const x2 = (-c - b * maxY) / a;
    if (x2 >= minX && x2 <= maxX) pts.push({ x: x2, y: maxY });
  }

  return pts.length >= 2 ? [pts[0], pts[1]] : null;
};
