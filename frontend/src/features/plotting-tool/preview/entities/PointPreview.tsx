import { CLIP_PLANES } from '@/components/common/grid/3DGrid/utils';
import { IViewportData } from '@/components/common/grid/Grid';
import {
  GEOMETRY_STYLE,
  PREVIEW_STYLE,
  useGeometryPalette,
} from '@/features/plotting/style/geometryStyle';
import { logicalToWorld } from '@/util/viewportSpace';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { previewState } from '../previewState';

export const PointPreview = ({ viewportRef }: { viewportRef?: React.RefObject<IViewportData> }) => {
  const palette = useGeometryPalette();
  const meshRef = useRef<THREE.Mesh>(null!);
  const worldPos = new THREE.Vector3();

  useFrame(({ camera }) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const spec = previewState.spec;
    if (!spec || spec.type !== 'point') {
      mesh.visible = false;
      return;
    }

    mesh.visible = true;

    if (camera instanceof THREE.OrthographicCamera) {
      mesh.position.set(spec.point.x, spec.point.y, spec.point.z ?? 0);
      const s = 40 / camera.zoom;
      mesh.scale.set(s, s, s);
    } else if (camera instanceof THREE.PerspectiveCamera) {
      // World position = offset + logical position * scale
      const world = logicalToWorld(spec.point, viewportRef?.current);
      mesh.position.set(world.x, world.y, world.z);

      meshRef.current.getWorldPosition(worldPos);
      const dist = camera.position.distanceTo(worldPos);
      const s = dist * 0.05;
      meshRef.current.scale.set(s, s, s);
    }
  });

  return (
    <mesh ref={meshRef} visible={false} renderOrder={1}>
      <sphereGeometry
        args={[GEOMETRY_STYLE.pointRadius * PREVIEW_STYLE.pointRadiusScale, 16, 16]}
      />
      <meshStandardMaterial
        color={palette.point}
        emissive={palette.point}
        emissiveIntensity={0.5}
        transparent
        opacity={PREVIEW_STYLE.pointOpacity}
        depthWrite={false}
        clippingPlanes={CLIP_PLANES}
      />
    </mesh>
  );
};
