import { CLIP_PLANES } from '@/components/common/grid/3DGrid/utils';
import { IViewportData } from '@/components/common/grid/Grid';
import { picker3D } from '@/features/plotting-tool/hit/3DHandler/Picker3D';
import { logicalToWorld } from '@/util/viewportSpace';
import { Sphere } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { memo, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GEOMETRY_STYLE, useGeometryPalette } from '../style/geometryStyle';
import { visibleWorldRadius } from '../style/pointScale';

export const PointEntity = memo(function PointEntity({
  element,
  isSelected,
  viewportRef,
}: {
  element: any;
  isSelected?: boolean;
  viewportRef?: React.RefObject<IViewportData>;
}) {
  const { x, y, z } = element.params ?? {};
  const hasPosition = Number.isFinite(x) && Number.isFinite(y);
  const is3D = (element.dimension ?? '2D') === '3D';
  const sphereRef = useRef<THREE.Mesh>(null!);
  const worldPos = new THREE.Vector3();
  const palette = useGeometryPalette();

  const color = isSelected
    ? palette.selected
    : element.colorRole
      ? palette[element.colorRole as keyof typeof palette]
      : element.color || palette.point;

  useFrame(({ camera }) => {
    const mesh = sphereRef.current;
    if (!mesh || !hasPosition) return;

    if (camera instanceof THREE.OrthographicCamera) {
      mesh.scale.setScalar(40 / camera.zoom);
      return;
    }

    if (!(camera instanceof THREE.PerspectiveCamera)) return;

    // World position = offset + logical position * scale
    const world = logicalToWorld({ x, y, z: z ?? 0 }, viewportRef?.current);
    mesh.position.set(world.x, world.y, world.z);

    mesh.getWorldPosition(worldPos);
    const radius = visibleWorldRadius(camera, worldPos, GEOMETRY_STYLE.pointRadius);
    mesh.scale.setScalar(radius / GEOMETRY_STYLE.pointRadius);
  });

  useEffect(() => {
    if (!is3D) return;
    const mesh = sphereRef.current;
    if (!mesh) return;

    picker3D.registerMesh(element.id, mesh);
    return () => {
      picker3D.unregisterMesh(mesh);
      picker3D.unregisterOwner(element.id);
    };
  }, [is3D, element.id]);

  if (!hasPosition) return null;

  return (
    <Sphere ref={sphereRef} position={[x, y, z ?? 0]} args={[GEOMETRY_STYLE.pointRadius, 16, 16]}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.5}
        clippingPlanes={CLIP_PLANES}
      />
    </Sphere>
  );
});
