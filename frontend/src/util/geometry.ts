import type { IViewportData } from '@/components/common/grid/Grid';
import { InteractionContext } from '@/interface';
import * as THREE from 'three';
import { snapToGrid } from './snap';
import { logicalToWorld, worldToLogical } from './viewportSpace';

type Point2D = { x: number; y: number };
type Point3Dish = { x: number; y: number; z?: number };

// Attach circle to which plane
export const circlePlaneFromPoints = (
  center: Point3Dish,
  rim: Point3Dish,
): { radius: number; normalAxis: number } => {
  const centerZ = center.z ?? 0;
  const rimZ = rim.z ?? 0;
  const distanceX = Math.abs(rim.x - center.x);
  const distanceY = Math.abs(rim.y - center.y);
  const distanceZ = Math.abs(rimZ - centerZ);
  const normalAxis =
    distanceZ <= distanceX && distanceZ <= distanceY ? 2 : distanceX <= distanceY ? 0 : 1;
  return { radius: Math.hypot(distanceX, distanceY, distanceZ), normalAxis };
};

const AXES = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
const MAX_CONSTRUCTION_DISTANCE = 1000;
const cameraForward = new THREE.Vector3();
const anchorVector = new THREE.Vector3();

type Anchor = { x: number; y: number; z?: number };

// Select the axis most aligned with the camera direction (lower axis index)
export const cameraFacingAxis = (camera: THREE.Camera): number => {
  camera.getWorldDirection(cameraForward);

  let axis = 0;
  let best = -1;
  for (let i = 0; i < 3; i++) {
    const alignment = Math.abs(cameraForward.dot(AXES[i]));
    if (alignment > best) {
      best = alignment;
      axis = i;
    }
  }
  return axis;
};

// Intersect a ray with the axis-aligned plane
export const intersectAxisPlane = (
  ray: THREE.Ray,
  axis: number,
  planeConstant: number,
  maxDistance = Infinity,
): { x: number; y: number; z: number } | null => {
  const normal = AXES[axis];
  const denom = ray.direction.dot(normal);

  if (Math.abs(denom) < 1e-6) return null;

  const t = (planeConstant - ray.origin.dot(normal)) / denom;
  if (t < 0 || t > maxDistance) return null;

  const point = ray.origin.clone().addScaledVector(ray.direction, t);
  return { x: point.x, y: point.y, z: point.z };
};

// Keep 3D points at same construction depth
// by using the most camera-facing axis-aligned plane, passing through the anchor
const construct3DPoint = (
  ctx: InteractionContext,
  anchor?: Anchor,
): { x: number; y: number; z: number } | null => {
  const { ray, camera } = ctx;
  if (!ray || !camera) return null;

  const axis = cameraFacingAxis(camera);
  const planeConstant = anchor
    ? AXES[axis].dot(anchorVector.set(anchor.x, anchor.y, anchor.z ?? 0))
    : 0;

  return intersectAxisPlane(ray, axis, planeConstant, MAX_CONSTRUCTION_DISTANCE);
};

export const getSmartPoint = (ctx: InteractionContext, anchor?: Anchor) => {
  const { point, data, hit, pickRadius, is3D } = ctx;

  const viewport = is3D ? data.viewport : null;

  if (hit?.data) {
    return {
      pos: { x: hit.data.x, y: hit.data.y, z: hit.data.z ?? 0 },
      hit,
    };
  }

  if (is3D) {
    // construct3DPoint intersects the pointer ray, so the anchor has to go in as world space
    const world = construct3DPoint(ctx, anchor ? logicalToWorld(anchor, viewport) : undefined);
    const pos = world
      ? worldToLogical(world, viewport)
      : // Ray parallel to the construction plane
        { ...worldToLogical(point, viewport), z: 0 };
    return { pos, hit: null };
  }

  const gx = snapToGrid(point.x, data.gridStep);
  const gy = snapToGrid(point.y, data.gridStep);

  if (Math.hypot(point.x - gx, point.y - gy) < pickRadius) {
    return { pos: { x: gx, y: gy, z: 0 }, hit: null };
  }

  return {
    pos: {
      x: snapToGrid(point.x, 0.01),
      y: snapToGrid(point.y, 0.01),
      z: 0,
    },
    hit: null,
  };
};

// Unit direction vector of a line from its params
export const lineDirectionFromParams = (params: any): { x: number; y: number } | null => {
  if (!params) return null;

  const { p1, p2, a, b } = params;

  if (p1 && p2) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy);
    return len > 0 ? { x: dx / len, y: dy / len } : null;
  }

  if (typeof a === 'number' && typeof b === 'number') {
    const len = Math.hypot(a, b);
    return len > 0 ? { x: -b / len, y: a / len } : null;
  }

  return null;
};

export const lineImplicitFromPoints = (
  p1: Point2D,
  p2: Point2D,
): { a: number; b: number; c: number } => ({
  a: p1.y - p2.y,
  b: p2.x - p1.x,
  c: p1.x * p2.y - p2.x * p1.y,
});

export const clipLineToViewport = (
  a: number,
  b: number,
  c: number,
  viewport: IViewportData | null | undefined,
): [Point2D, Point2D] | null => {
  if (!viewport) return null;

  const { minX, minY } = viewport;
  const maxX = viewport.maxX ?? minX;
  const maxY = viewport.maxY ?? minY;

  const pts: Point2D[] = [];

  if (Math.abs(b) > 0.0001) {
    const y1 = (-c - a * minX) / b;
    if (y1 >= minY && y1 <= maxY) pts.push({ x: minX, y: y1 });
    const y2 = (-c - a * maxX) / b;
    if (y2 >= minY && y2 <= maxY) pts.push({ x: maxX, y: y2 });
  }
  if (Math.abs(a) > 0.0001) {
    const x1 = (-c - b * minY) / a;
    if (x1 >= minX && x1 <= maxX) pts.push({ x: x1, y: minY });
    const x2 = (-c - b * maxY) / a;
    if (x2 >= minX && x2 <= maxX) pts.push({ x: x2, y: maxY });
  }

  return pts.length >= 2 ? [pts[0], pts[1]] : null;
};

type Point3D = { x: number; y: number; z: number };

export const clipLineToBox3D = (
  p1: Point3D,
  p2: Point3D,
  half: number,
): [Point3D, Point3D] | null => {
  const distance = { x: p2.x - p1.x, y: p2.y - p1.y, z: p2.z - p1.z };
  let tMin = -Infinity;
  let tMax = Infinity;

  for (const axis of ['x', 'y', 'z'] as const) {
    if (Math.abs(distance[axis]) < 1e-9) {
      if (p1[axis] < -half || p1[axis] > half) return null;
      continue;
    }
    let t1 = (-half - p1[axis]) / distance[axis];
    let t2 = (half - p1[axis]) / distance[axis];
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
  }

  if (tMin > tMax) return null;
  return [
    { x: p1.x + tMin * distance.x, y: p1.y + tMin * distance.y, z: p1.z + tMin * distance.z },
    { x: p1.x + tMax * distance.x, y: p1.y + tMax * distance.y, z: p1.z + tMax * distance.z },
  ];
};
