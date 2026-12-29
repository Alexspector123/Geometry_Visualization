'use client';
import { PLOT_VIEW_OFFSET } from '@/components/common/grid/3DGrid/utils';
import { useCanvasStore, useToolStore } from '@/stores';
import { OrbitControls, OrthographicCamera, PerspectiveCamera } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export const SceneController = () => {
  const is3D = useCanvasStore((state) => state.is3D);
  const viewRequest = useCanvasStore((state) => state.viewRequest);
  const clearViewRequest = useCanvasStore((state) => state.clearViewRequest);

  const orbitRef = useRef<any>(null);
  const { camera } = useThree();
  const size = useThree((state) => state.size);
  const isDragging = useToolStore((state) => state.isDragging);
  const DISTANCE = 35;
  useEffect(() => {
    if (viewRequest && is3D && orbitRef.current) {
      orbitRef.current.reset();

      camera.up.set(0, 0, 1);

      if (viewRequest === 'xy') {
        camera.position.set(0, 0, DISTANCE);
      } else if (viewRequest === 'xz') {
        camera.position.set(0, -DISTANCE, 0);
      } else if (viewRequest === 'yz') {
        camera.position.set(DISTANCE, 0, 0);
      }

      camera.lookAt(0, 0, 0);
      orbitRef.current.target.set(0, 0, 0);
      orbitRef.current.update();

      clearViewRequest();
    }
  }, [viewRequest, is3D, camera, clearViewRequest]);

  useEffect(() => {
    if (orbitRef.current) {
      orbitRef.current.reset();
      if (!is3D) {
        camera.position.set(0, 0, DISTANCE);
        camera.up.set(0, 1, 0);
      } else {
        camera.position.set(20, -20, 20);
        camera.up.set(0, 0, 1);
      }
      camera.lookAt(0, 0, 0);
      orbitRef.current.update();
    }
  }, [is3D, camera]);

  // Nudges the plot on screen by shifting the frustum
  useEffect(() => {
    if (!is3D || !(camera instanceof THREE.PerspectiveCamera)) return;

    camera.setViewOffset(
      size.width,
      size.height,
      PLOT_VIEW_OFFSET.x * size.width,
      PLOT_VIEW_OFFSET.y * size.height,
      size.width,
      size.height,
    );
    return () => camera.clearViewOffset();
  }, [camera, is3D, size.width, size.height]);

  return (
    <>
      <ambientLight intensity={0.5} />

      {!is3D ? (
        <OrthographicCamera
          makeDefault
          position={[0, 0, DISTANCE]}
          zoom={40}
          near={0.1}
          far={5000}
        />
      ) : (
        <PerspectiveCamera makeDefault position={[20, -20, 20]} fov={50} near={0.1} far={5000}>
          <pointLight intensity={1.5} decay={0} />
        </PerspectiveCamera>
      )}

      <OrbitControls
        enabled={!isDragging}
        ref={orbitRef}
        enableRotate={is3D}
        enableZoom={!is3D}
        maxPolarAngle={is3D ? Math.PI : Math.PI / 2}
        minPolarAngle={is3D ? 0 : Math.PI / 2}
        mouseButtons={{
          LEFT: is3D ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN,
          MIDDLE: THREE.MOUSE.DOLLY,
        }}
      />
    </>
  );
};
