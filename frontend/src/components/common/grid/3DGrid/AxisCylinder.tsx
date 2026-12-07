import * as THREE from 'three';
import { useScenePalette } from '../scene-palette';
import { AXIS_RADIUS, BOX_WORLD_SIZE, CLIP_PLANES } from './Grid3D.utils';

const AXIS_ROTATIONS: [number, number, number][] = [
  [0, 0, Math.PI / 2], // X-axis
  [0, 0, 0], // Y-axis
  [Math.PI / 2, 0, 0], // Z-axis
];

export function AxisCylinders({ meshRefs }: { meshRefs: React.RefObject<THREE.Mesh | null>[] }) {
  const palette = useScenePalette();

  return (
    <>
      {AXIS_ROTATIONS.map((rot, i) => (
        <mesh key={i} ref={meshRefs[i]} rotation={rot}>
          <cylinderGeometry args={[AXIS_RADIUS, AXIS_RADIUS, BOX_WORLD_SIZE * 6, 6]} />
          <meshBasicMaterial
            color={palette.axis3D}
            transparent
            opacity={0.85}
            clippingPlanes={CLIP_PLANES}
          />
        </mesh>
      ))}
    </>
  );
}
