import { IRoot } from './interface';

const DEFAULT_DEDUPE_TOLERANCE = 1e-3;

export const dedupeNear = (points: IRoot[], worldTolerance = DEFAULT_DEDUPE_TOLERANCE): IRoot[] => {
  const toleranceSquare = worldTolerance * worldTolerance;
  const out: IRoot[] = [];
  for (const point of points) {
    const dupe = out.some((q) => (q.x - point.x) ** 2 + (q.y - point.y) ** 2 < toleranceSquare);
    if (!dupe) out.push(point);
  }
  return out;
};
