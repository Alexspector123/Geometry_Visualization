import { Sphere } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { memo, useRef } from 'react';
import * as THREE from 'three';
import { GEOMETRY_STYLE } from '../style/geometryStyle';

export const PointEntity = memo(function PointEntity({ element, isSelected }: any) {
  const { x, y, z } = element.params || { x: 0, y: 0, z: 0 };
  const meshRef = useRef<THREE.Group>(null!);
  const worldPos = new THREE.Vector3();

  useFrame(({ camera }) => {
    if (!meshRef.current) return;

    if (camera instanceof THREE.OrthographicCamera) {
      const s = 40 / camera.zoom;
      meshRef.current.scale.set(s, s, s);
    } else if (camera instanceof THREE.PerspectiveCamera) {
      meshRef.current.getWorldPosition(worldPos);
      const dist = camera.position.distanceTo(worldPos);
      const s = dist * 0.05;
      meshRef.current.scale.set(s, s, s);
    }
  });
  return (
    <group ref={meshRef} position={[x, y, z]}>
      <Sphere args={[GEOMETRY_STYLE.pointRadius, 16, 16]}>
        <meshStandardMaterial
          color={isSelected ? GEOMETRY_STYLE.selectedColor : element.color || GEOMETRY_STYLE.pointColor}
          emissive={isSelected ? GEOMETRY_STYLE.selectedColor : element.color || GEOMETRY_STYLE.pointColor}
          emissiveIntensity={0.5}
        />
      </Sphere>
    </group>
  );
});
