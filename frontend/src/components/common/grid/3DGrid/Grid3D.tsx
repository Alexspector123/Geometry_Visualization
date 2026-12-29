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
  MAX_SPAN,
  MIN_SPAN,
  updateAxis,
} from './utils';

export const Grid3D = (props: { viewportRef: any; gridStatus: IGridStatus }) => {
  const { viewportRef, gridStatus } = props;
  const { gl } = useThree();
  const palette = useScenePalette();
  const setGridStep = useCanvasStore((state) => state.setGridStep);
  const viewEpoch = useCanvasStore((state) => state.viewEpoch);
  const viewBoxRequest = useCanvasStore((state) => state.viewBoxRequest);
  const clearViewBoxRequest = useCanvasStore((state) => state.clearViewBoxRequest);

  // scaleRef is the source of truth; zoomScale only re-renders GridPlanes
  const scaleRef = useRef(1);
  const [zoomScale, setZoomScale] = useState(1);
  // World offset of the content
  const offsetRef = useRef(new THREE.Vector3());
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
  const onWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();

    const prev = scaleRef.current;
    const next = prev * (e.deltaY > 0 ? 0.9 : 1.1);

    scaleRef.current = next;
    const group = contentGroupRef.current;
    if (group) group.scale.setScalar(next);
    setZoomScale(next);
  }, []);

  useEffect(() => {
    gl.localClippingEnabled = true;
    const el = gl.domElement;
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [gl, onWheel]);

  const showBox = useCallback((centre: number[], span: number) => {
    const next = BOX_WORLD_SIZE / THREE.MathUtils.clamp(span, MIN_SPAN, MAX_SPAN);
    scaleRef.current = next;
    // world = offset + scale * logical, so logical `centre` lands on world 0
    offsetRef.current.set(-next * centre[0], -next * centre[1], -next * centre[2]);
    const group = contentGroupRef.current;
    if (group) {
      group.scale.setScalar(next);
      group.position.copy(offsetRef.current);
    }
    setZoomScale(next);
  }, []);

  // Any snap-view request recentres the box
  useEffect(() => {
    showBox([0, 0, 0], BOX_WORLD_SIZE);
  }, [viewEpoch, showBox]);

  const centreNow = useCallback(() => {
    const scale = scaleRef.current;
    const centre = offsetRef.current;
    return [-centre.x / scale, -centre.y / scale, -centre.z / scale];
  }, []);

  // A range typed in the settings panel
  useEffect(() => {
    if (!viewBoxRequest) return;

    const centre = centreNow();
    let span = Infinity;

    [viewBoxRequest.x, viewBoxRequest.y, viewBoxRequest.z].forEach((range, i) => {
      if (!range) return;
      const [min, max] = range;
      if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return;
      centre[i] = (min + max) / 2;
      span = Math.min(span, max - min);
    });

    if (Number.isFinite(span)) showBox(centre, span);
    clearViewBoxRequest();
  }, [viewBoxRequest, clearViewBoxRequest, showBox, centreNow]);

  useFrame(() => {
    const command = viewportRef.current?.command;
    if (command) {
      if (command.type === 'ZOOM' && command.value > 0) {
        showBox(centreNow(), (BOX_WORLD_SIZE * 40) / command.value);
      } else if (command.type === 'HOME') {
        showBox([0, 0, 0], BOX_WORLD_SIZE);
      }
      delete viewportRef.current.command;
    }

    const scale = scaleRef.current;
    const offset = offsetRef.current;
    const effectiveZoom = scale * (600 / BOX_WORLD_SIZE);
    const primary = calcNiceStep(effectiveZoom);
    const secondary = primary / 5;

    const minX = (-BOX_HALF - offset.x) / scale;
    const maxX = (BOX_HALF - offset.x) / scale;
    const minY = (-BOX_HALF - offset.y) / scale;
    const maxY = (BOX_HALF - offset.y) / scale;
    const minZ = (-BOX_HALF - offset.z) / scale;
    const maxZ = (BOX_HALF - offset.z) / scale;

    viewportRef.current = {
      minX,
      maxX,
      minY,
      maxY,
      minZ,
      maxZ,
      initialSize: BOX_WORLD_SIZE / scale,
      step: primary,
      scale: scale,
      offset: [offset.x, offset.y, offset.z],
      zoom: 40 * scale,
    };

    if (secondary !== useCanvasStore.getState().gridStep) setGridStep(secondary);

    const newKey = `${primary}`;
    if (newKey !== stepKeyRef.current) {
      stepKeyRef.current = newKey;
      setGridStepLocal({ primary, secondary });
    }

    const faceX = THREE.MathUtils.clamp(0, minX, maxX);
    const faceY = THREE.MathUtils.clamp(0, minY, maxY);
    const faceZ = THREE.MathUtils.clamp(0, minZ, maxZ);
    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;
    const midZ = (minZ + maxZ) / 2;

    const inv = 1 / scale;
    axisMeshRefs[0].current?.position.set(midX, faceY, faceZ);
    axisMeshRefs[1].current?.position.set(faceX, midY, faceZ);
    axisMeshRefs[2].current?.position.set(faceX, faceY, midZ);
    axisMeshRefs.forEach((r) => r.current?.scale.setScalar(inv));

    // Labels:
    // - fontSize in LOCAL space = LABEL_SIZE / s  → appears as LABEL_SIZE in world space
    // - offset  in LOCAL space = LABEL_OFFSET / s → appears as LABEL_OFFSET in world space
    const fontSize = LABEL_SIZE / scale;
    const localOffset = LABEL_OFFSET / scale;

    // Ticks ride the same face as their axis line
    updateAxis(
      xRefs,
      Math.ceil(minX / primary) * primary,
      maxX,
      primary,
      fontSize,
      localOffset,
      (v, o) => [v, faceY + o, faceZ],
    );
    updateAxis(
      yRefs,
      Math.ceil(minY / primary) * primary,
      maxY,
      primary,
      fontSize,
      localOffset,
      (v, o) => [faceX + o, v, faceZ],
    );
    updateAxis(
      zRefs,
      Math.ceil(minZ / primary) * primary,
      maxZ,
      primary,
      fontSize,
      localOffset,
      (v, o) => [faceX + o, faceY, v],
    );
  });
  return (
    <group>
      <BoundingBox />

      {gridStatus.showGrid && (
        <GridPlanes
          primary={gridStepLocal.primary}
          secondary={gridStepLocal.secondary}
          scale={zoomScale}
          thick={!!gridStatus.thickLines}
        />
      )}

      <group ref={contentGroupRef}>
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
