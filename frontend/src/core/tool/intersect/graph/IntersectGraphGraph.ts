import { FLOATS_PER_SEGMENT } from '@/constants';
import { ISegmentBuffer, segmentCount } from '@/interface/GraphGeometry';
import { ISeed } from '../interface';
import { EPS } from '../shared';

const segmentSegmentIntersection = (
  ax1: number,
  ay1: number,
  ax2: number,
  ay2: number,
  bx1: number,
  by1: number,
  bx2: number,
  by2: number,
): ISeed | null => {
  // Vector segment A
  const rx = ax2 - ax1;
  const ry = ay2 - ay1;
  // Vector segment B
  const sx = bx2 - bx1;
  const sy = by2 - by1;
  const denom = rx * sy - ry * sx;
  if (Math.abs(denom) < EPS) return null; // parallel chords

  const t = ((bx1 - ax1) * sy - (by1 - ay1) * sx) / denom;
  const u = ((bx1 - ax1) * ry - (by1 - ay1) * rx) / denom;
  if (t < -EPS || t > 1 + EPS || u < -EPS || u > 1 + EPS) return null;

  // Radius is the distance from the intersection point to either segment endpoint
  const radius = Math.max(Math.hypot(rx, ry), Math.hypot(sx, sy));

  return { x: ax1 + t * rx, y: ay1 + t * ry, radius };
};

export const intersectGraphGraph = (a: ISegmentBuffer, b: ISegmentBuffer): ISeed[] => {
  const roots: ISeed[] = [];
  const countA = segmentCount(a);
  const countB = segmentCount(b);

  for (let i = 0; i < countA; i++) {
    const offsetA = i * FLOATS_PER_SEGMENT;
    const ax1 = a[offsetA];
    const ay1 = a[offsetA + 1];
    const ax2 = a[offsetA + 2];
    const ay2 = a[offsetA + 3];
    const aMinX = Math.min(ax1, ax2);
    const aMaxX = Math.max(ax1, ax2);
    const aMinY = Math.min(ay1, ay2);
    const aMaxY = Math.max(ay1, ay2);

    for (let j = 0; j < countB; j++) {
      const offsetB = j * FLOATS_PER_SEGMENT;
      const bx1 = b[offsetB];
      const by1 = b[offsetB + 1];
      const bx2 = b[offsetB + 2];
      const by2 = b[offsetB + 3];

      // Cheap AABB reject before the full line-line solve
      if (aMaxX < Math.min(bx1, bx2) || aMinX > Math.max(bx1, bx2)) continue;
      if (aMaxY < Math.min(by1, by2) || aMinY > Math.max(by1, by2)) continue;

      const hit = segmentSegmentIntersection(ax1, ay1, ax2, ay2, bx1, by1, bx2, by2);
      if (hit) roots.push(hit);
    }
  }

  return roots;
};
