import { Line as DreiLine } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';
import { getInfiniteLinePoints, IPreviewProps } from './PreviewComponent';

export const LinePreview = ({ points, currentPoint, viewportRef }: IPreviewProps) => {
  if (!points || points.length === 0 || !currentPoint) return null;

  const getLinePoints = useMemo(() => {
    const p1 = new THREE.Vector3(points[0].x, points[0].y, 0);
    const p2 = new THREE.Vector3(currentPoint.x, currentPoint.y, 0);

    return getInfiniteLinePoints(p1, p2, viewportRef);
  }, [points, currentPoint, viewportRef]);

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
