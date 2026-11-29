import { FLOATS_PER_SEGMENT } from '@/constants';
import { ISegmentBuffer, segmentCount } from '@/interface/GraphGeometry';
import { ISeed } from '../interface';
import { clampToLineExtent, EPS, sign } from '../shared';

export const intersectLineGraph = (segments: ISegmentBuffer, line: any): ISeed[] => {
  const { a, b, c } = line;
  const seeds: ISeed[] = [];
  const count = segmentCount(segments);

  for (let i = 0; i < count; i++) {
    const offset = i * FLOATS_PER_SEGMENT;
    const x1 = segments[offset];
    const y1 = segments[offset + 1];
    const x2 = segments[offset + 2];
    const y2 = segments[offset + 3];

    const v1 = a * x1 + b * y1 + c;
    const v2 = a * x2 + b * y2 + c;
    const radius = Math.hypot(x2 - x1, y2 - y1) || EPS;

    if (v1 === 0) {
      seeds.push({ x: x1, y: y1, radius });
      continue;
    }
    if (sign(v1) === sign(v2)) continue; // no sign change across this chord

    const t = v1 / (v1 - v2);
    seeds.push({ x: x1 + t * (x2 - x1), y: y1 + t * (y2 - y1), radius });
  }

  return clampToLineExtent(seeds, line);
};
