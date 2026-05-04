import * as THREE from 'three';
import { AXIS_RADIUS, BOX_WORLD_SIZE, CLIP_PLANES } from './Grid3D.utils';

const AXIS_CONFIGS = [
  { rot: [0, 0, Math.PI / 2] as [number, number, number], color: '#AAAAAA' }, // X-axis
  { rot: [0, 0, 0] as [number, number, number], color: '#AAAAAA' }, // Y-axis
  { rot: [Math.PI / 2, 0, 0] as [number, number, number], color: '#AAAAAA' }, // Z-axis
];

export function AxisCylinders({ meshRefs }: { meshRefs: React.RefObject<THREE.Mesh | null>[] }) {
  return (
    <>
      {AXIS_CONFIGS.map(({ rot, color }, i) => (
        <mesh key={i} ref={meshRefs[i]} rotation={rot}>
          <cylinderGeometry args={[AXIS_RADIUS, AXIS_RADIUS, BOX_WORLD_SIZE * 6, 6]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.85}
            clippingPlanes={CLIP_PLANES}
          />
        </mesh>
      ))}
    </>
  );
}
