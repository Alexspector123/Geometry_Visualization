import * as THREE from 'three';
import { IPreviewProps } from './PreviewComponent';

export const VectorPreview = ({ points, currentPoint }: IPreviewProps) => {
  if (!points?.length || !currentPoint) return null;
  const start = new THREE.Vector3(points[0].x, points[0].y, 0);
  const end = new THREE.Vector3(currentPoint.x, currentPoint.y, 0);

  const direction = new THREE.Vector3().subVectors(end, start);
  const length = direction.length();

  if (length < 0.0001) return null;

  return <arrowHelper args={[direction.normalize(), start, length, '#3b82f6', 0.2, 0.1]} />;
};
