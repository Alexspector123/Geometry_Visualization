import { CLIP_PLANES } from '@/components/common/grid/3DGrid/utils';
import { IViewportData } from '@/components/common/grid/Grid';
import { viewportOffset, viewportScale } from '@/util/viewportSpace';
import { Line as DreiLine } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { memo, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { elementColor } from '../style/color.util';
import { useGeometryLineWidth, useGeometryPalette } from '../style/geometryStyle';

export const CircleEntity = memo(function CircleEntity({
  element,
  isSelected,
  viewportRef,
}: {
  element: any;
  isSelected?: boolean;
  viewportRef?: React.RefObject<IViewportData>;
}) {
  const { center, radius, normalAxis = 2 } = element.params ?? {};
  const is3D = (element.dimension ?? '2D') === '3D';
  const palette = useGeometryPalette();
  const lineWidth = useGeometryLineWidth();

  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;

    const viewport = is3D ? viewportRef?.current : null;
    const scale = viewportScale(viewport);
    const [offsetX, offsetY, offsetZ] = viewportOffset(viewport);
    if (group.scale.x !== scale) group.scale.setScalar(scale);
    group.position.set(offsetX, offsetY, offsetZ);
  });

  const points = useMemo(() => {
    if (!center || radius === undefined) return null;

    const curve = new THREE.EllipseCurve(0, 0, radius, radius, 0, 2 * Math.PI, false, 0);
    const points2d = curve.getPoints(64);

    // Modulo method
    const uAxis = (normalAxis + 1) % 3;
    const vAxis = (normalAxis + 2) % 3;
    const centerArr = [center.x, center.y, center.z ?? 0];

    return points2d.map((p) => {
      const out = [...centerArr];
      out[uAxis] += p.x;
      out[vAxis] += p.y;
      return new THREE.Vector3(out[0], out[1], out[2]);
    });
  }, [center, radius, normalAxis]);

  if (!points) return null;

  return (
    <group ref={groupRef}>
      <DreiLine
        points={points}
        color={isSelected ? palette.selected : elementColor(element, palette)}
        lineWidth={lineWidth}
        clippingPlanes={is3D ? CLIP_PLANES : null}
      />
    </group>
  );
});
