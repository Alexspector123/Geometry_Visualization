import { clipLineToViewport } from '@/util/geometry';
import { Line as DreiLine } from '@react-three/drei';
import { memo, useMemo } from 'react';
import * as THREE from 'three';
import { GEOMETRY_STYLE } from '../style/geometryStyle';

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
            isSelected ? GEOMETRY_STYLE.selectedColor : element.color,
            0.2,
            0.1,
          ]}
        />
      );
    }
    const points = [new THREE.Vector3(p1.x, p1.y, 0), new THREE.Vector3(p2.x, p2.y, 0)];
    return (
      <DreiLine
        points={points}
        color={isSelected ? GEOMETRY_STYLE.selectedColor : element.color}
        lineWidth={GEOMETRY_STYLE.lineWidth}
      />
    );
  }
  if (subType === 'RAY') {
    const direction = new THREE.Vector3(p2.x - p1.x, p2.y - p1.y, 0).normalize();
    const farPoint = new THREE.Vector3(p1.x, p1.y, 0).add(direction.multiplyScalar(1000));
    return (
      <DreiLine
        points={[new THREE.Vector3(p1.x, p1.y, 0), farPoint]}
        color={element.color}
        lineWidth={GEOMETRY_STYLE.lineWidth}
      />
    );
  }
  const points = useMemo(() => {
    if (!viewport) return [];
    if (isInfinite) {
      const clipped = clipLineToViewport(a, b, c, viewport);
      if (!clipped) return [];
      return clipped.map((p) => new THREE.Vector3(p.x, p.y, 0));
    }
    if (p1 && p2) {
      return [new THREE.Vector3(p1.x, p1.y, 0), new THREE.Vector3(p2.x, p2.y, 0)];
    }
    return [];
  }, [a, b, c, viewport]);

  if (points.length < 2) return null;
  return (
    <DreiLine
      points={points}
      color={isSelected ? GEOMETRY_STYLE.selectedColor : element.color}
      lineWidth={GEOMETRY_STYLE.lineWidth}
    />
  );
});
