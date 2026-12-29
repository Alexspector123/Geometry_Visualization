import { BOX_HALF, CLIP_PLANES } from '@/components/common/grid/3DGrid/utils';
import { IViewportData } from '@/components/common/grid/Grid';
import { clipLineToBox3D, clipLineToViewport } from '@/util/geometry';
import { viewportOffset, viewportScale } from '@/util/viewportSpace';
import { Line as DreiLine } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { memo, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { elementColor } from '../style/color.util';
import { useGeometryLineWidth, useGeometryPalette } from '../style/geometryStyle';

interface LineProps {
  element: any;
  viewportRef?: React.RefObject<IViewportData>;
  isSelected?: boolean;
}

export const LineEntity = memo(function LineEntity(lineProps: LineProps) {
  const { element, viewportRef, isSelected } = lineProps;
  const { a, b, c, isInfinite, p1, p2, subType } = element.params ?? {};
  const is3D = (element.dimension ?? '2D') === '3D';
  const palette = useGeometryPalette();
  const lineWidth = useGeometryLineWidth();
  const color = isSelected ? palette.selected : elementColor(element, palette);

  const [clipped, setClipped] = useState<THREE.Vector3[] | null>(null);
  const lastClipKey = useRef('');

  // Params are logical (math) coordinates
  const groupRef = useRef<THREE.Group>(null);
  const arrowRef = useRef<THREE.ArrowHelper>(null);

  useFrame(() => {
    const viewport = is3D ? viewportRef?.current : null;
    const scale = viewportScale(viewport);
    const [offsetX, offsetY, offsetZ] = viewportOffset(viewport);
    const group = groupRef.current;
    if (group) {
      if (group.scale.x !== scale) group.scale.setScalar(scale);
      group.position.set(offsetX, offsetY, offsetZ);
    }

    if (!isInfinite || subType === 'RAY') return;

    if (is3D) {
      if (!p1 || !p2) return;
      // The box is BOX_HALF in world units, so it is BOX_HALF / scale wide in logical ones
      const logicalHalf = BOX_HALF / scale;
      const centre = [-offsetX / scale, -offsetY / scale, -offsetZ / scale];
      const key = `3d|${p1.x}|${p1.y}|${p1.z}|${p2.x}|${p2.y}|${p2.z}|${logicalHalf}|${centre}`;
      if (key === lastClipKey.current) return;
      lastClipKey.current = key;

      const shift = (p: { x: number; y: number; z?: number }, sign: number) => ({
        x: p.x + sign * centre[0],
        y: p.y + sign * centre[1],
        z: (p.z ?? 0) + sign * centre[2],
      });
      const points = clipLineToBox3D(shift(p1, -1), shift(p2, -1), logicalHalf);
      setClipped(
        points
          ? points.map((p) => {
              const back = shift(p, 1);
              return new THREE.Vector3(back.x, back.y, back.z);
            })
          : null,
      );
      return;
    }

    const view2D = viewportRef?.current;
    if (!view2D) return;

    const key = `${a}|${b}|${c}|${view2D.minX}|${view2D.minY}|${view2D.maxX}|${view2D.maxY}`;
    if (key === lastClipKey.current) return;
    lastClipKey.current = key;

    const points = clipLineToViewport(a, b, c, view2D);
    setClipped(points ? points.map((p) => new THREE.Vector3(p.x, p.y, 0)) : null);
  });

  // arrowHelper builds its own line and cone materials
  useEffect(() => {
    const arrow = arrowRef.current;
    if (!arrow) return;

    const planes = is3D ? CLIP_PLANES : null;
    (arrow.line.material as THREE.Material).clippingPlanes = planes;
    (arrow.cone.material as THREE.Material).clippingPlanes = planes;
  }, [is3D, p1, p2]);

  if (!element.params) return null;

  // Keeps 3D geometry inside the grid's bounding box, the way points and previews are clipped
  const clippingPlanes = is3D ? CLIP_PLANES : null;

  const renderLine = (points: THREE.Vector3[]) => (
    <group ref={groupRef}>
      <DreiLine
        points={points}
        color={color}
        lineWidth={lineWidth}
        clippingPlanes={clippingPlanes}
      />
    </group>
  );

  if (!isInfinite) {
    if (!p1 || !p2) return null;
    const z1 = is3D ? (p1.z ?? 0) : 0;
    const z2 = is3D ? (p2.z ?? 0) : 0;

    if (subType === 'VECTOR') {
      return (
        <group ref={groupRef}>
          <arrowHelper
            ref={arrowRef}
            args={[
              new THREE.Vector3(p2.x - p1.x, p2.y - p1.y, z2 - z1).normalize(),
              new THREE.Vector3(p1.x, p1.y, z1),
              Math.hypot(p2.x - p1.x, p2.y - p1.y, z2 - z1),
              color,
              0.2,
              0.1,
            ]}
          />
        </group>
      );
    }

    return renderLine([new THREE.Vector3(p1.x, p1.y, z1), new THREE.Vector3(p2.x, p2.y, z2)]);
  }

  if (subType === 'RAY') {
    if (!p1 || !p2) return null;
    const z1 = is3D ? (p1.z ?? 0) : 0;
    const z2 = is3D ? (p2.z ?? 0) : 0;

    const direction = new THREE.Vector3(p2.x - p1.x, p2.y - p1.y, z2 - z1).normalize();
    const origin = new THREE.Vector3(p1.x, p1.y, z1);

    // Drawn far past the view and cut back by the clipping planes in 3D / the camera in 2D
    return renderLine([origin, origin.clone().add(direction.multiplyScalar(1000))]);
  }

  if (!clipped || clipped.length < 2) return null;

  return renderLine(clipped);
});
