import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { CLIP_PLANES } from '@/components/common/grid/3DGrid/utils';
import { GEOMETRY_STYLE, PREVIEW_STYLE } from '@/features/plotting/style/geometryStyle';
import { previewState } from '../previewState';

export const PointPreview = () => {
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
    mesh.position.set(spec.point.x, spec.point.y, spec.point.z ?? 0);

    if (camera instanceof THREE.OrthographicCamera) {
      const s = 40 / camera.zoom;
      mesh.scale.set(s, s, s);
    } else if (camera instanceof THREE.PerspectiveCamera) {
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
        color={GEOMETRY_STYLE.pointColor}
        emissive={GEOMETRY_STYLE.pointColor}
        emissiveIntensity={0.5}
        transparent
        opacity={PREVIEW_STYLE.pointOpacity}
        depthWrite={false}
        clippingPlanes={CLIP_PLANES}
      />
    </mesh>
  );
};
