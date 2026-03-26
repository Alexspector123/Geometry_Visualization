import { Line as DreiLine } from '@react-three/drei';
import { memo, useMemo } from 'react';
import * as THREE from 'three';

export const LineEntity = memo(function LineEntity({ element, viewport, isSelected }: any) {
  const { a, b, c, isInfinite, p1, p2, subType } = element.params || { a: 0, b: 0, c: 0 };
  if (!isInfinite) {
    if (subType === 'VECTOR') {
      return (
        <arrowHelper
          args={[
            new THREE.Vector3(p2.x - p1.x, p2.y - p1.y, 0).normalize(),
            new THREE.Vector3(p1.x, p1.y, 0),
            Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2),
            isSelected ? '#facc15' : element.color,
            0.2,
            0.1,
          ]}
        />
      );
    }
    const points = [new THREE.Vector3(p1.x, p1.y, 0), new THREE.Vector3(p2.x, p2.y, 0)];
    return (
      <DreiLine points={points} color={isSelected ? '#facc15' : element.color} lineWidth={3} />
    );
  }
  if (subType === 'RAY') {
    const direction = new THREE.Vector3(p2.x - p1.x, p2.y - p1.y, 0).normalize();
    const farPoint = new THREE.Vector3(p1.x, p1.y, 0).add(direction.multiplyScalar(1000));
    return (
      <DreiLine
        points={[new THREE.Vector3(p1.x, p1.y, 0), farPoint]}
        color={element.color}
        lineWidth={3}
      />
    );
  }
  const points = useMemo(() => {
    if (!viewport) return [];
    if (isInfinite) {
      const { minX, maxX, minY, maxY } = viewport;
      const pts: THREE.Vector3[] = [];
      if (Math.abs(b) > 0.0001) {
        const y1 = (-c - a * minX) / b;
        if (y1 >= minY && y1 <= maxY) pts.push(new THREE.Vector3(minX, y1, 0));
        const y2 = (-c - a * maxX) / b;
        if (y2 >= minY && y2 <= maxY) pts.push(new THREE.Vector3(maxX, y2, 0));
      }
      if (Math.abs(a) > 0.0001) {
        const x1 = (-c - b * minY) / a;
        if (x1 >= minX && x1 <= maxX) pts.push(new THREE.Vector3(x1, minY, 0));
        const x2 = (-c - b * maxY) / a;
        if (x2 >= minX && x2 <= maxX) pts.push(new THREE.Vector3(x2, maxY, 0));
      }
      return pts;
    }
    if (p1 && p2) {
      return [new THREE.Vector3(p1.x, p1.y, 0), new THREE.Vector3(p2.x, p2.y, 0)];
    }
    return [];
  }, [a, b, c, viewport]);

  if (points.length < 2) return null;
  return <DreiLine points={points} color={isSelected ? '#facc15' : element.color} lineWidth={3} />;
});
