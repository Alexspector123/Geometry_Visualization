import * as THREE from 'three';

import { useScenePalette } from '../scene-palette';
import { AXIS_RADIUS, BOX_WORLD_SIZE, CLIP_PLANES } from './utils';

const AXIS_ROTATIONS: [number, number, number][] = [
  [0, 0, Math.PI / 2], // X-axis
  [0, 0, 0], // Y-axis
  [Math.PI / 2, 0, 0], // Z-axis
];

export function AxisCylinders(props: {
  meshRefs: React.RefObject<THREE.Mesh | null>[];
  thick?: boolean;
}) {
  const { meshRefs, thick } = props;
  const palette = useScenePalette();
  const radius = thick ? AXIS_RADIUS * 2 : AXIS_RADIUS;

  return (
    <>
      {AXIS_ROTATIONS.map((rot, i) => (
        <mesh key={i} ref={meshRefs[i]} rotation={rot}>
          <cylinderGeometry args={[radius, radius, BOX_WORLD_SIZE * 6, 6]} />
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
