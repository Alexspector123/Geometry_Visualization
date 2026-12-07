import { IViewportData } from '@/components/common/grid/Grid';
import { clipLineToViewport } from '@/util/geometry';
import { Line as DreiLine } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { memo, useRef, useState } from 'react';
import * as THREE from 'three';
import { GEOMETRY_STYLE } from '../style/geometryStyle';

interface LineProps {
  element: any;
  viewportRef?: React.RefObject<IViewportData>;
  isSelected?: boolean;
}

export const LineEntity = memo(function LineEntity(lineProps: LineProps) {
  const { element, viewportRef, isSelected } = lineProps;
  const { a, b, c, isInfinite, p1, p2, subType } = element.params ?? {};
  const color = isSelected ? GEOMETRY_STYLE.selectedColor : element.color;

  const [clipped, setClipped] = useState<THREE.Vector3[] | null>(null);
  const lastClipKey = useRef('');

  useFrame(() => {
    if (!isInfinite || subType === 'RAY') return;

    const viewport = viewportRef?.current;
    if (!viewport) return;

    const key = `${a}|${b}|${c}|${viewport.minX}|${viewport.minY}|${viewport.maxX}|${viewport.maxY}`;
    if (key === lastClipKey.current) return;
    lastClipKey.current = key;

    const points = clipLineToViewport(a, b, c, viewport);
    setClipped(points ? points.map((p) => new THREE.Vector3(p.x, p.y, 0)) : null);
  });

  if (!element.params) return null;

  if (!isInfinite) {
    if (!p1 || !p2) return null;

    if (subType === 'VECTOR') {
      return (
        <arrowHelper
          args={[
            new THREE.Vector3(p2.x - p1.x, p2.y - p1.y, 0).normalize(),
            new THREE.Vector3(p1.x, p1.y, 0),
            Math.hypot(p2.x - p1.x, p2.y - p1.y),
            color,
            0.2,
            0.1,
          ]}
        />
      );
    }

    return (
      <DreiLine
        points={[new THREE.Vector3(p1.x, p1.y, 0), new THREE.Vector3(p2.x, p2.y, 0)]}
        color={color}
        lineWidth={GEOMETRY_STYLE.lineWidth}
      />
    );
  }

  if (subType === 'RAY') {
    if (!p1 || !p2) return null;

    const direction = new THREE.Vector3(p2.x - p1.x, p2.y - p1.y, 0).normalize();
    const origin = new THREE.Vector3(p1.x, p1.y, 0);

    return (
      <DreiLine
        points={[origin, origin.clone().add(direction.multiplyScalar(1000))]}
        color={color}
        lineWidth={GEOMETRY_STYLE.lineWidth}
      />
    );
  }

  if (!clipped || clipped.length < 2) return null;

  return <DreiLine points={clipped} color={color} lineWidth={GEOMETRY_STYLE.lineWidth} />;
});
