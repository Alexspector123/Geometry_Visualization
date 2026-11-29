import { IRoot } from '../interface';
import { clampToLineExtent, EPS } from '../shared';

export const intersectLineLine = (lineA: any, lineB: any): IRoot[] => {
  const det = lineA.a * lineB.b - lineB.a * lineA.b;
  if (Math.abs(det) < EPS) return [];

  const x = (lineA.b * lineB.c - lineB.b * lineA.c) / det;
  const y = (lineB.a * lineA.c - lineA.a * lineB.c) / det;

  return clampToLineExtent(clampToLineExtent([{ x, y }], lineA), lineB);
};
