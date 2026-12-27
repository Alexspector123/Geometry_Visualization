import type { IViewportData } from '@/components/common/grid/Grid';
import { logicalToWorld, worldToLogical } from '@/util/viewportSpace';
import * as THREE from 'three';

type Vec3Point = { x: number; y: number; z?: number };
type Viewport = IViewportData | null | undefined;

export interface IClosestOnMesh {
  x: number;
  y: number;
  z: number;
  distanceSq: number;
}

// Clamp bounds for the parameter t
export const SEGMENT_BOUNDS: [number, number] = [0, 1];
export const RAY_BOUNDS: [number, number] = [0, Infinity];
export const INFINITE_LINE_BOUNDS: [number, number] = [-Infinity, Infinity];

// r = a + t * (b - a) with t clamped to [tMin, tMax]
export const closestPointOnLine = (
  px: number,
  py: number,
  pz: number,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  [tMin, tMax]: [number, number] = SEGMENT_BOUNDS,
): IClosestOnMesh => {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const lengthSquared = dx * dx + dy * dy + dz * dz;

  let t =
    lengthSquared > 0 ? ((px - ax) * dx + (py - ay) * dy + (pz - az) * dz) / lengthSquared : 0;
  t = Math.min(Math.max(t, tMin), tMax);

  const x = ax + t * dx;
  const y = ay + t * dy;
  const z = az + t * dz;
  const distanceSq = (px - x) * (px - x) + (py - y) * (py - y) + (pz - z) * (pz - z);
  return { x, y, z, distanceSq };
};

const scratchVector = new THREE.Vector3();

export const worldSpacePointToPixel = (
  point: { x: number; y: number; z?: number },
  camera: THREE.Camera,
  gl: THREE.WebGLRenderer,
): { x: number; y: number } | null => {
  scratchVector.set(point.x, point.y, point.z ?? 0).project(camera);
  if (scratchVector.z > 1 || scratchVector.z < -1) return null;

  const rect = gl.domElement.getBoundingClientRect();
  return {
    x: rect.left + ((scratchVector.x + 1) / 2) * rect.width,
    y: rect.top + ((1 - scratchVector.y) / 2) * rect.height,
  };
};

// How close to the cursor a world-space candidate has to land on screen to count as a hit
const PICK_PIXEL_RADIUS = 4;
// Projects a logical point to a screen pixel, applying the viewport transform on the way
export const logicalPointToPixel = (
  point: Vec3Point,
  viewport: Viewport,
  renderer: { camera: THREE.Camera; gl: THREE.WebGLRenderer },
): { x: number; y: number } | null =>
  worldSpacePointToPixel(logicalToWorld(point, viewport), renderer.camera, renderer.gl);

// The pointer ray arrives in world space; element indexes are logical
export const worldRayToLogical = (ray: THREE.Ray, viewport: Viewport): THREE.Ray => {
  const origin = worldToLogical(ray.origin, viewport);
  return new THREE.Ray(new THREE.Vector3(origin.x, origin.y, origin.z), ray.direction.clone());
};

// Logical bounds of the visible box
export const logicalBounds = (
  viewport: Viewport,
): { min: [number, number, number]; max: [number, number, number] } | null => {
  if (!viewport) return null;
  const { minX, minY, minZ } = viewport;
  const maxX = viewport.maxX ?? -minX;
  const maxY = viewport.maxY ?? -minY;
  const maxZ = viewport.maxZ ?? -minZ;
  if (![minX, minY, minZ, maxX, maxY, maxZ].every(Number.isFinite)) return null;
  return { min: [minX, minY, minZ], max: [maxX, maxY, maxZ] };
};

// Candidates outside the box are clipped away by CLIP_PLANES
export const isInsideLogicalBounds = (point: Vec3Point, viewport: Viewport): boolean => {
  const bounds = logicalBounds(viewport);
  if (!bounds) return true;

  const coordinates = [point.x, point.y, point.z ?? 0];
  // A hair of slack so a point placed exactly on the box face still counts
  const slack = 1e-6 * Math.max(1, Math.abs(bounds.max[0] - bounds.min[0]));
  return coordinates.every((v, i) => v >= bounds.min[i] - slack && v <= bounds.max[i] + slack);
};

// Keep only the part of the segment inside the logical bounds
// Liang–Barsky algorithm
export const clipSegmentToLogicalBounds = (
  pointA: Vec3Point,
  pointB: Vec3Point,
  viewport: Viewport,
): [Vec3Point, Vec3Point] | null => {
  const bounds = logicalBounds(viewport);
  if (!bounds) return [pointA, pointB];

  const from = [pointA.x, pointA.y, pointA.z ?? 0];
  const span = [pointB.x - pointA.x, pointB.y - pointA.y, (pointB.z ?? 0) - (pointA.z ?? 0)];
  let tMin = 0;
  let tMax = 1;

  for (let i = 0; i < 3; i++) {
    // Relative to the box, so the test holds at any zoom
    const extent = Math.max(Math.abs(bounds.max[i] - bounds.min[i]), Number.MIN_VALUE);
    if (Math.abs(span[i]) < 1e-9 * extent) {
      if (from[i] < bounds.min[i] || from[i] > bounds.max[i]) return null;
      continue;
    }
    let t1 = (bounds.min[i] - from[i]) / span[i];
    let t2 = (bounds.max[i] - from[i]) / span[i];
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  // Coordinate of t on the line
  const at = (t: number): Vec3Point => ({
    x: from[0] + t * span[0],
    y: from[1] + t * span[1],
    z: from[2] + t * span[2],
  });
  return [at(tMin), at(tMax)];
};

// Measure the cursor's distance to the nearest point on the segment
// Allows picking between sampled points, even at high zoom
export const pixelDistanceToSegment = (
  pointA: { x: number; y: number },
  pointB: { x: number; y: number },
  cursor: { x: number; y: number },
): { distanceSq: number; t: number } => {
  const dx = pointB.x - pointA.x;
  const dy = pointB.y - pointA.y;
  const lengthSq = dx * dx + dy * dy;

  // Sub-pixel segment: both ends are effectively the same point on screen
  const t =
    lengthSq < 1e-12 ? 0 : ((cursor.x - pointA.x) * dx + (cursor.y - pointA.y) * dy) / lengthSq;
  const clamped = Math.min(Math.max(t, 0), 1);
  const ex = pointA.x + clamped * dx - cursor.x;
  const ey = pointA.y + clamped * dy - cursor.y;
  return { distanceSq: ex * ex + ey * ey, t: clamped };
};

export const isWithinPickRadius = (distanceSq: number): boolean =>
  distanceSq < PICK_PIXEL_RADIUS * PICK_PIXEL_RADIUS;

// Closest approach between a logical ray and the element's line
// Returns null when the two are near parallel, which leaves the caller to fall back to screen space
export const closestOnLineToRay = (
  ray: THREE.Ray,
  a: Vec3Point,
  b: Vec3Point,
  [sMin, sMax]: [number, number],
): { point: Vec3Point; s: number; t: number } | null => {
  const e = [b.x - a.x, b.y - a.y, (b.z ?? 0) - (a.z ?? 0)];
  const d = [ray.direction.x, ray.direction.y, ray.direction.z];
  const w0 = [ray.origin.x - a.x, ray.origin.y - a.y, ray.origin.z - (a.z ?? 0)];

  const dot = (p: number[], q: number[]) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const dd = dot(d, d);
  const de = dot(d, e);
  const ee = dot(e, e);
  const dw = dot(d, w0);
  const ew = dot(e, w0);

  // denom = |e|^2 * |d|^2 * sin^2(angle); the comparison is relative, so it holds at any scale
  const denom = dd * ee - de * de;
  if (denom <= 1e-10 * dd * ee) return null;

  // Solving d/dt = d/ds = 0 for |w0 + tD - sE|^2 gives s = (dd*ew - de*dw) / denom
  let s = (dd * ew - de * dw) / denom;
  s = Math.min(Math.max(s, sMin), sMax);

  // Re-solve t for the clamped s, then keep it in front of the camera
  let t = (s * de - dw) / dd;
  if (t < 0) {
    // Pinned at the ray origin, the nearest point on the line is at s = ew / ee
    t = 0;
    s = ee > 0 ? Math.min(Math.max(ew / ee, sMin), sMax) : sMin;
  }

  return {
    point: { x: a.x + s * e[0], y: a.y + s * e[1], z: (a.z ?? 0) + s * e[2] },
    s,
    t,
  };
};
