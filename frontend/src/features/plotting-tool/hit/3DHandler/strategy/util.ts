export interface IClosestOnMesh {
  x: number;
  y: number;
  z: number;
  distanceSq: number;
}

export const closestPointOnSegment = (
  px: number,
  py: number,
  pz: number,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
): IClosestOnMesh => {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const segmentLengthSquared = dx * dx + dy * dy + dz * dz;

  let projectionRatio =
    segmentLengthSquared > 0
      ? ((px - ax) * dx + (py - ay) * dy + (pz - az) * dz) / segmentLengthSquared
      : 0;
  projectionRatio = projectionRatio < 0 ? 0 : projectionRatio > 1 ? 1 : projectionRatio;

  const x = ax + projectionRatio * dx;
  const y = ay + projectionRatio * dy;
  const z = az + projectionRatio * dz;
  const distanceSq = (px - x) * (px - x) + (py - y) * (py - y) + (pz - z) * (pz - z);
  return { x, y, z, distanceSq };
};
