import { CLIP_PLANES } from '@/components/common/grid/3DGrid/utils';
import { IViewportData } from '@/components/common/grid/Grid';
import { PREVIEW_STYLE, useGeometryPalette } from '@/features/plotting/style/geometryStyle';
import { viewportOffset, viewportScale } from '@/util/viewportSpace';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { previewState } from '../previewState';

const DIRECTION = new THREE.Vector3(1, 0, 0);
const ORIGIN = new THREE.Vector3();

export const VectorPreview = ({
  viewportRef,
}: {
  viewportRef?: React.RefObject<IViewportData>;
}) => {
  const groupRef = useRef<THREE.Group>(null!);
  const palette = useGeometryPalette();
  const arrow = useMemo(() => {
    const helper = new THREE.ArrowHelper(DIRECTION, ORIGIN, 1, 0xffffff, 0.2, 0.1);
    helper.visible = false;

    const lineMaterial = helper.line.material as THREE.LineBasicMaterial;
    lineMaterial.transparent = true;
    lineMaterial.opacity = PREVIEW_STYLE.opacity;
    lineMaterial.clippingPlanes = CLIP_PLANES;

    const coneMaterial = helper.cone.material as THREE.MeshBasicMaterial;
    coneMaterial.transparent = true;
    coneMaterial.opacity = PREVIEW_STYLE.opacity;
    coneMaterial.clippingPlanes = CLIP_PLANES;

    return helper;
  }, []);

  // Track the colour mode to align the ghost and object
  useEffect(() => {
    arrow.setColor(palette.construction);
  }, [arrow, palette]);

  useFrame(() => {
    // World position/length = offset + logical position/length * scale
    const viewport = viewportRef?.current;
    const scale = viewportScale(viewport);
    const [offsetX, offsetY, offsetZ] = viewportOffset(viewport);
    const group = groupRef.current;
    if (group) {
      if (group.scale.x !== scale) group.scale.setScalar(scale);
      group.position.set(offsetX, offsetY, offsetZ);
    }

    const spec = previewState.spec;
    if (!spec || spec.type !== 'line' || spec.subType !== 'VECTOR') {
      arrow.visible = false;
      return;
    }

    const [from, to] = spec.points;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dz = (to.z ?? 0) - (from.z ?? 0);
    const length = Math.hypot(dx, dy, dz);

    if (length < 1e-9) {
      arrow.visible = false;
      return;
    }

    arrow.position.set(from.x, from.y, from.z ?? 0);
    arrow.setDirection(DIRECTION.set(dx / length, dy / length, dz / length));
    arrow.setLength(length, Math.min(0.2, length * 0.5), Math.min(0.1, length * 0.5));
    arrow.visible = true;
  });

  return (
    <group ref={groupRef}>
      <primitive object={arrow} />
    </group>
  );
};
