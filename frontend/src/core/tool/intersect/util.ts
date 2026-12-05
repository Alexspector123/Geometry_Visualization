import { IRoot } from './interface';

export const EPS = 1e-6;

export const byXThenY = (a: IRoot, b: IRoot) => (a.x !== b.x ? a.x - b.x : a.y - b.y);

export const sign = (v: number) => (v > 0 ? 1 : v < 0 ? -1 : 0);

// Restrict roots on an infinite-line solve
export const clampToLineExtent = <T extends IRoot>(roots: T[], line: any): T[] => {
  if (!line?.p1 || !line?.p2 || line.subType === undefined) return roots;

  const { p1, p2, subType } = line;
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const squareLength = dx * dx + dy * dy;
  if (squareLength < EPS) return roots;

  return roots.filter((root) => {
    const t = ((root.x - p1.x) * dx + (root.y - p1.y) * dy) / squareLength;
    return subType === 'RAY' ? t >= -EPS : t >= -EPS && t <= 1 + EPS;
  });
};
