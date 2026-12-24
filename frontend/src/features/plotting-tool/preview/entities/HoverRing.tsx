import { CLIP_PLANES } from '@/components/common/grid/3DGrid/utils';
import { GEOMETRY_STYLE } from '@/features/plotting/style/geometryStyle';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { previewState } from '../previewState';

const SEGMENTS = 32;

export const HoverRing = () => {
  const lineRef = useRef<THREE.LineLoop>(null!);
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
    const zoom = camera instanceof THREE.OrthographicCamera ? camera.zoom : 40;
    const radius = 10 / zoom;
    const positions = geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < SEGMENTS; i++) {
      const theta = (i / SEGMENTS) * Math.PI * 2;
      positions.setXYZ(
        i,
        hover.x + Math.cos(theta) * radius,
        hover.y + Math.sin(theta) * radius,
        hover.z ?? 0,
      );
    }
    positions.needsUpdate = true;
  });

  return (
    <lineLoop ref={lineRef} geometry={geometry} visible={false}>
      <lineBasicMaterial
        color={GEOMETRY_STYLE.selectedColor}
        transparent
        opacity={0.7}
        depthWrite={false}
        clippingPlanes={CLIP_PLANES}
      />
    </lineLoop>
  );
};
