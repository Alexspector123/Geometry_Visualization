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
