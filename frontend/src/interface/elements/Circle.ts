export interface ICircle {
  center: { x: number; y: number; z: number };
  radius: number;
  // 3D ONLY
  // Determine which axis (0=x, 1=y, 2=z) the circle's plane is normal to
  // Always 2 (XY plane) for 2D circles.
  normalAxis?: number;
}
