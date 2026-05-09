import { Line as DreiLine } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';
import { getInfiniteLinePoints, IPreviewProps } from './PreviewComponent';

export const PerpendicularPreview = ({ points, currentPoint, viewportRef }: IPreviewProps) => {
  if (!currentPoint) return null;

  const getLinePoints = useMemo(() => {
    let pFixed: THREE.Vector3;
    let direction: THREE.Vector3;

    if (points.length >= 2) {
      pFixed = new THREE.Vector3(currentPoint.x, currentPoint.y, 0);
      const normalVector = new THREE.Vector3().subVectors(
        new THREE.Vector3(points[1].x, points[1].y, 0),
        new THREE.Vector3(points[0].x, points[0].y, 0),
      );
      direction = new THREE.Vector3(-normalVector.y, normalVector.x, 0);
    } else if (points.length === 1) {
      pFixed = new THREE.Vector3(points[0].x, points[0].y, 0);
      return [];
    } else {
      return [];
    }

    if (direction.lengthSq() === 0) return [];

    const pTemp = new THREE.Vector3().copy(pFixed).add(direction);

    return getInfiniteLinePoints(pFixed, pTemp, viewportRef);
  }, [points, currentPoint, viewportRef]);

  if (getLinePoints.length < 2) return null;

  return (
    <DreiLine
      points={getLinePoints}
      color='#3b82f6'
      lineWidth={3}
      transparent
      opacity={0.5}
      depthTest={false}
    />
  );
};
