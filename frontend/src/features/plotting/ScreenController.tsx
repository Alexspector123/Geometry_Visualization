'use client';
import { useToolStore } from '@/stores';
import { useGeoStore } from '@/stores/geoStore';
import { OrbitControls, OrthographicCamera, PerspectiveCamera } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export const SceneController = () => {
  const is3D = useGeoStore((state) => state.is3D);
  const orbitRef = useRef<any>(null);
  const { camera } = useThree();
  const isDragging = useToolStore((state) => state.isDragging);

  useEffect(() => {
    if (orbitRef.current) {
      orbitRef.current.reset();

      if (!is3D) {
        camera.position.set(0, 0, 50);
        camera.up.set(0, 1, 0);
        camera.lookAt(0, 0, 0);
      } else {
        camera.position.set(20, -20, 20);
        camera.up.set(0, 0, 1);
        camera.lookAt(0, 0, 0);
      }
      orbitRef.current.update();
    }
  }, [is3D, camera]);

  return (
    <>
      {!is3D ? (
        <OrthographicCamera makeDefault position={[0, 0, 50]} zoom={40} near={0.1} far={5000} />
      ) : (
        <PerspectiveCamera makeDefault position={[20, -20, 20]} fov={50} near={0.1} far={5000} />
      )}

      <OrbitControls
        enabled={!isDragging}
        ref={orbitRef}
        enableRotate={is3D}
        enableZoom={!is3D}
        enablePan={!is3D}
        maxPolarAngle={is3D ? Math.PI / 1.5 : Math.PI / 2}
        minPolarAngle={is3D ? 0 : Math.PI / 2}
        mouseButtons={{
          LEFT: is3D ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: is3D ? undefined : THREE.MOUSE.PAN,
        }}
      />
    </>
  );
};
