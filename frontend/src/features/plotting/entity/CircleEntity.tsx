import { Line as DreiLine } from '@react-three/drei';
import { memo, useMemo } from 'react';
import * as THREE from 'three';

export const CircleEntity = memo(function CircleEntity({ element, isSelected }: any) {
  const { center, radius } = element.params || { center: { x: 0, y: 0 }, radius: 1 };

  const points = useMemo(() => {
    const curve = new THREE.EllipseCurve(
      center.x,
      center.y,
      radius,
      radius,
      0,
      2 * Math.PI,
      false,
      0,
    );

    const points2d = curve.getPoints(64);
    return points2d.map((p) => new THREE.Vector3(p.x, p.y, 0));
  }, [center.x, center.y, radius]);

  return <DreiLine points={points} color={isSelected ? '#facc15' : element.color} lineWidth={3} />;
});
