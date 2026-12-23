import * as THREE from 'three';

// A point's sphere is sized in world units
const MIN_ANGULAR_FRACTION = 0.002;
const MAX_ANGULAR_FRACTION = 0.08;

export const visibleWorldRadius = (
  camera: THREE.PerspectiveCamera,
  worldPos: THREE.Vector3,
  baseRadius: number,
): number => {
  const distance = camera.position.distanceTo(worldPos);
  return Math.min(
    Math.max(baseRadius, distance * MIN_ANGULAR_FRACTION),
    distance * MAX_ANGULAR_FRACTION,
  );
};
