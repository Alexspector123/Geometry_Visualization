import { FLOATS_PER_SEGMENT } from '@/constants';
import { ISegmentBuffer, segmentCount } from '@/interface/GraphGeometry';
import { ISeed } from '../interface';
import { EPS } from '../shared';

export const intersectCircleGraph = (segments: ISegmentBuffer, circle: any): ISeed[] => {
  const { center, radius: r } = circle;
  const seeds: ISeed[] = [];
  const count = segmentCount(segments);
  const radiusSquare = r * r;

  for (let i = 0; i < count; i++) {
    const offset = i * FLOATS_PER_SEGMENT;
    const x1 = segments[offset];
    const y1 = segments[offset + 1];
    const x2 = segments[offset + 2];
    const y2 = segments[offset + 3];

    const dx = x2 - x1;
    const dy = y2 - y1;
    const fx = x1 - center.x;
    const fy = y1 - center.y;

    const A = dx * dx + dy * dy;
    if (A < EPS) continue;
    const B = 2 * (fx * dx + fy * dy);
    const C = fx * fx + fy * fy - radiusSquare;
    const disc = B * B - 4 * A * C;
    if (disc < 0) continue;

    const sqrtDisc = Math.sqrt(disc);
    const radius = Math.sqrt(A) || EPS;
    const rootA = (-B - sqrtDisc) / (2 * A);
    const rootB = (-B + sqrtDisc) / (2 * A);
    for (const t of [rootA, rootB]) {
      if (t < -EPS || t > 1 + EPS) continue;
      seeds.push({ x: x1 + t * dx, y: y1 + t * dy, radius });
    }
  }

  return seeds;
};
