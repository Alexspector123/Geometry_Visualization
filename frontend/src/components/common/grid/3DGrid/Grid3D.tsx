import { useCanvasStore } from '@/stores';
import { useFrame, useThree } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { IGridStatus } from '../Grid';
import { LabelPool } from '../LabelPool';
import { useScenePalette } from '../scene-palette';
import { AxisCylinders } from './AxisCylinder';
import { BoundingBox } from './BoundingBox';
import { GridPlanes } from './GridPlanes';
import {
  BOX_HALF,
  BOX_WORLD_SIZE,
  calcNiceStep,
  LABEL_OFFSET,
  LABEL_SIZE,
  makeLabelRef,
  MAX_LABELS,
  updateAxis,
} from './utils';

export const Grid3D = (props: { viewportRef: any; gridStatus: IGridStatus }) => {
  const { viewportRef, gridStatus } = props;
  const { gl } = useThree();
  const palette = useScenePalette();
  const setGridStep = useCanvasStore((state) => state.setGridStep);

  // Refs & State
  const [zoomScale, setZoomScale] = useState(1);
  const stepKeyRef = useRef<string>('');
  const contentGroupRef = useRef<THREE.Group>(null);

  const [gridStepLocal, setGridStepLocal] = useState({ primary: 1, secondary: 0.2 });

  const axisMeshRefs = useMemo(
    () => [
      { current: null as THREE.Mesh | null },
      { current: null as THREE.Mesh | null },
      { current: null as THREE.Mesh | null },
    ],
    [],
  );
  const xRefs = useMemo(() => Array.from({ length: MAX_LABELS }, makeLabelRef), []);
  const yRefs = useMemo(() => Array.from({ length: MAX_LABELS }, makeLabelRef), []);
  const zRefs = useMemo(() => Array.from({ length: MAX_LABELS }, makeLabelRef), []);

  // Logic Zoom
  const onWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 0.9 : 1.1;

      setZoomScale((prev) => {
        const next = prev * factor;
        if (contentGroupRef.current) contentGroupRef.current.scale.setScalar(next);
        const inv = 1 / next;
        axisMeshRefs.forEach((r) => {
          if (r.current) r.current.scale.setScalar(inv);
        });
        return next;
      });
    },
    [axisMeshRefs],
  );

  useEffect(() => {
    gl.localClippingEnabled = true;
    const el = gl.domElement;
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [gl, onWheel]);

  useFrame(() => {
    const s = zoomScale;
    const effectiveZoom = s * (600 / BOX_WORLD_SIZE);
    const primary = calcNiceStep(effectiveZoom);
    const secondary = primary / 5;

    const logicalHalf = BOX_HALF / s;

    viewportRef.current = {
      minX: -logicalHalf,
      maxX: logicalHalf,
      minY: -logicalHalf,
      maxY: logicalHalf,
      minZ: -logicalHalf,
      maxZ: logicalHalf,
      initialSize: logicalHalf * 2,
      step: primary,
      scale: s,
    };

    if (secondary !== useCanvasStore.getState().gridStep) setGridStep(secondary);

    const newKey = `${primary}`;
    if (newKey !== stepKeyRef.current) {
      stepKeyRef.current = newKey;
      setGridStepLocal({ primary, secondary });
    }

    // Labels:
    // - fontSize in LOCAL space = LABEL_SIZE / s  → appears as LABEL_SIZE in world space
    // - offset  in LOCAL space = LABEL_OFFSET / s → appears as LABEL_OFFSET in world space
    const fontSize = LABEL_SIZE / s;
    const localOffset = LABEL_OFFSET / s;
    const start = Math.ceil(-logicalHalf / primary) * primary;

    updateAxis(xRefs, start, logicalHalf, primary, fontSize, localOffset, (v, o) => [v, o, 0]);
    updateAxis(yRefs, start, logicalHalf, primary, fontSize, localOffset, (v, o) => [o, v, 0]);
    updateAxis(zRefs, start, logicalHalf, primary, fontSize, localOffset, (v, o) => [o, 0, v]);
  });
  return (
    <group>
      <BoundingBox />

      <group ref={contentGroupRef}>
        {gridStatus.showGrid && (
          <GridPlanes
            primary={gridStepLocal.primary}
            secondary={gridStepLocal.secondary}
            scale={zoomScale}
            thick={!!gridStatus.thickLines}
          />
        )}

        {gridStatus.showAxes && (
          <group>
            <AxisCylinders meshRefs={axisMeshRefs} thick={!!gridStatus.thickLines} />

            <LabelPool refs={xRefs} color={palette.axisLabel3D} rotation={[0, 0, 0]} />
            <LabelPool refs={yRefs} color={palette.axisLabel3D} rotation={[0, 0, 0]} />
            <LabelPool refs={zRefs} color={palette.axisLabel3D} rotation={[Math.PI / 2, 0, 0]} />
          </group>
        )}
      </group>
    </group>
  );
};
