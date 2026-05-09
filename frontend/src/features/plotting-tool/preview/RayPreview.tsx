import { Line as DreiLine } from '@react-three/drei';
import * as THREE from 'three';
import { IPreviewProps } from './PreviewComponent';

export const RayPreview = ({ points, currentPoint }: IPreviewProps) => {
  if (!points?.length || !currentPoint) return null;
  const start = new THREE.Vector3(points[0].x, points[0].y, 0);
  const target = new THREE.Vector3(currentPoint.x, currentPoint.y, 0);

  const direction = new THREE.Vector3().subVectors(target, start).normalize();
  const farPoint = new THREE.Vector3().copy(start).add(direction.multiplyScalar(1000));

  return (
    <DreiLine
      points={[start, farPoint]}
      color='#3b82f6'
      lineWidth={3}
      transparent
      opacity={0.5}
      depthTest={false}
    />
  );
};
