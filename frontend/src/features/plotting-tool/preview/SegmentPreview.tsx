import { Line as DreiLine } from '@react-three/drei';
import * as THREE from 'three';
import { IPreviewProps } from './PreviewComponent';
export const SegmentPreview = ({ points, currentPoint }: IPreviewProps) => {
  if (!points?.length || !currentPoint) return null;
  const p1 = new THREE.Vector3(points[0].x, points[0].y, 0);
  const p2 = new THREE.Vector3(currentPoint.x, currentPoint.y, 0);

  const direction = new THREE.Vector3().subVectors(p2, p1).normalize();
  if (direction.lengthSq() === 0) return null;

  return (
    <DreiLine
      points={[p1, p2]}
      color='#3b82f6'
      lineWidth={3}
      transparent
      opacity={0.5}
      depthTest={false}
    />
  );
};
