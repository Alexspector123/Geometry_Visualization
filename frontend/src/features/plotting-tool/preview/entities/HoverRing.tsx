import { CLIP_PLANES } from '@/components/common/grid/3DGrid/utils';
import { IViewportData } from '@/components/common/grid/Grid';
import { useGeometryPalette } from '@/features/plotting/style/geometryStyle';
import { logicalToWorld } from '@/util/viewportSpace';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { previewState } from '../previewState';

const SEGMENTS = 32;
// Fraction of the distance to the camera the ring spans under a perspective camera
const RING_ANGULAR_FRACTION = 0.01;

export const HoverRing = ({ viewportRef }: { viewportRef?: React.RefObject<IViewportData> }) => {
  const palette = useGeometryPalette();
  const lineRef = useRef<THREE.LineLoop>(null!);
  const worldCenter = useMemo(() => new THREE.Vector3(), []);
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SEGMENTS * 3), 3));
    return geo;
  }, []);

  useFrame(({ camera }) => {
    const line = lineRef.current;
    if (!line) return;

    const hover = previewState.hoverPoint;
    if (!hover) {
      line.visible = false;
      return;
    }

    line.visible = true;

    // hoverPoint is logical; this geometry is written straight into the unscaled preview group
    const center = logicalToWorld(hover, viewportRef?.current);
    const radius =
      camera instanceof THREE.OrthographicCamera
        ? 10 / camera.zoom
        : camera.position.distanceTo(worldCenter.set(center.x, center.y, center.z)) *
          RING_ANGULAR_FRACTION;

    const positions = geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < SEGMENTS; i++) {
      const theta = (i / SEGMENTS) * Math.PI * 2;
      positions.setXYZ(
        i,
        center.x + Math.cos(theta) * radius,
        center.y + Math.sin(theta) * radius,
        center.z,
      );
    }
    positions.needsUpdate = true;
  });

  return (
    <lineLoop ref={lineRef} geometry={geometry} visible={false}>
      <lineBasicMaterial
        color={palette.selected}
        transparent
        opacity={0.7}
        depthWrite={false}
        clippingPlanes={CLIP_PLANES}
      />
    </lineLoop>
  );
};
