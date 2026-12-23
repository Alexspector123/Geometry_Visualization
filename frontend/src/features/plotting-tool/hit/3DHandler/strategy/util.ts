import * as THREE from 'three';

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

export const worldSpacePointToScreenPixel = (
  point: { x: number; y: number; z?: number },
  camera: THREE.Camera,
  gl: THREE.WebGLRenderer,
): { x: number; y: number } | null => {
  scratchVector.set(point.x, point.y, point.z ?? 0).project(camera);
  if (scratchVector.z > 1) return null;

  const rect = gl.domElement.getBoundingClientRect();
  return {
    x: rect.left + ((scratchVector.x + 1) / 2) * rect.width,
    y: rect.top + ((1 - scratchVector.y) / 2) * rect.height,
  };
};

// How close to the cursor a world-space candidate has to land on screen to count as a hit
const PICK_PIXEL_RADIUS = 4;

// Check whether the point is inside the cursor of pick radius
export const isUnderCursor = (
  point: { x: number; y: number; z?: number },
  screenPoint: { x: number; y: number },
  renderer: { camera: THREE.Camera; gl: THREE.WebGLRenderer },
): boolean => {
  const screen = worldSpacePointToScreenPixel(point, renderer.camera, renderer.gl);
  if (!screen) return false;

  const dx = screen.x - screenPoint.x;
  const dy = screen.y - screenPoint.y;
  return dx * dx + dy * dy < PICK_PIXEL_RADIUS * PICK_PIXEL_RADIUS;
};
