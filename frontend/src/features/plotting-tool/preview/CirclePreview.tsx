import * as THREE from 'three';
import { IPreviewProps } from './PreviewComponent';

export const CirclePreview = ({ points, currentPoint }: IPreviewProps) => {
  if (!points?.length || !currentPoint) return null;
  const center = new THREE.Vector3(points[0].x, points[0].y, 0);
  const pointOnCircle = new THREE.Vector3(currentPoint.x, currentPoint.y, 0);

  const radius = center.distanceTo(pointOnCircle);
  if (radius < 0.001) return null;

  return (
    <group>
      <mesh position={center}>
        <ringGeometry args={[radius - 0.1, radius + 0.1, 64]} />
        <meshBasicMaterial color='#3b82f6' transparent opacity={0.5} />
      </mesh>
    </group>
  );
};
