'use client';

import { THRESHOLD } from '@/constants/Threshold';
import { hitManager } from '@/features/plotting-tool/hit/HitTestManager';
import { previewState } from '@/features/plotting-tool/preview/previewState';
import { TOOL_REGISTRY, ToolType, getToolHint } from '@/features/plotting-tool/tools/ToolManager';
import { IGeoElement } from '@/interface/GeoElement';
import { IHitResult } from '@/interface/HitTest';
import { InteractionContext } from '@/interface/Tool';
import { useCanvasStore } from '@/stores';
import { useGeoStore } from '@/stores/geoStore';
import { useToolStore } from '@/stores/toolStore';
import { getSmartPoint } from '@/util';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { IViewportData } from './grid/Grid';

interface IHitCache {
  x: number;
  y: number;
  zoom: number;
  elements: Map<string, IGeoElement>;
  is3D: boolean;
  hit: IHitResult | null;
}
// Maximum time for double click (ms)
const DOUBLE_CLICK_MS = 350;
// Maxium pixel between 2 click
const DOUBLE_CLICK_PX = 6;

export const InteractiveGraph = ({
  viewportRef,
}: {
  viewportRef: React.RefObject<IViewportData>;
}) => {
  const { gl, camera: liveCamera } = useThree();

  // Latest pointer position, written on the DOM event and consumed one per frame
  const probe = useRef(new THREE.Vector3());
  const screenProbe = useRef({ x: 0, y: 0 });
  const rayRef = useRef(new THREE.Ray());
  const cameraRef = useRef<THREE.Camera | null>(null);
  const movePendingRef = useRef(false);
  const hitCacheRef = useRef<IHitCache | null>(null);

  // Check the mouse interacts in canvas or not
  const mouseInsideRef = useRef(false);

  // Last pointerdown's time/screen position, for manual double-click detection
  const lastPointerRef = useRef<{ time: number; x: number; y: number } | null>(null);

  const resolveHit = (
    zoom: number,
    pickRadius: number,
    elements: Map<string, IGeoElement>,
    is3D: boolean,
  ): IHitResult | null => {
    const cache = hitCacheRef.current;
    const point = probe.current;

    if (
      cache &&
      cache.x === point.x &&
      cache.y === point.y &&
      cache.zoom === zoom &&
      cache.elements === elements &&
      cache.is3D === is3D
    ) {
      return cache.hit;
    }

    const camera = cameraRef.current ?? liveCamera;
    const hit = hitManager.hit({
      point,
      threshold: pickRadius,
      zoom,
      elements,
      is3D,
      ray: rayRef.current,
      viewport: viewportRef.current,
      screenPoint: screenProbe.current,
      renderer: { gl, camera },
    });
    hitCacheRef.current = { x: point.x, y: point.y, zoom, elements, is3D, hit };
    return hit;
  };

  const buildContext = (event?: ThreeEvent<MouseEvent>): InteractionContext => {
    const zoom = viewportRef.current?.zoom || 40;
    const pickRadius = THRESHOLD / zoom;

    const { gridStep, is3D } = useCanvasStore.getState();
    const geo = useGeoStore.getState();
    const { elements } = geo;
    const { selectObject } = useToolStore.getState();

    return {
      point: probe.current,
      screenPoint: screenProbe.current,
      is3D,
      event,
      get hit() {
        return resolveHit(zoom, pickRadius, elements, is3D);
      },
      hitAll: () =>
        hitManager.hitAll({
          point: probe.current,
          threshold: pickRadius,
          zoom,
          elements,
          is3D,
          ray: rayRef.current,
          viewport: viewportRef.current,
          screenPoint: screenProbe.current,
          renderer: { gl, camera: cameraRef.current ?? liveCamera },
        }),
      pickRadius,
      // Falls back to the last known pointer ray/camera when called with no event
      ray: event?.ray ?? rayRef.current,
      camera: event?.camera ?? cameraRef.current ?? liveCamera,
      actions: {
        getNextAvailableLabel: geo.getNextAvailableLabel,
        addElement: geo.addElement,
        updateElement: geo.updateElement,
        moveElement: geo.moveElement,
        removeElement: geo.removeElement,
        selectObject,
      },
      data: { gridStep, zoom, elements, viewport: viewportRef.current },
    };
  };

  const trackPointer = (event: ThreeEvent<MouseEvent>) => {
    mouseInsideRef.current = true;
    probe.current.copy(event.point);
    screenProbe.current.x = event.clientX;
    screenProbe.current.y = event.clientY;
    if (event.ray) rayRef.current.copy(event.ray);
    if (event.camera) cameraRef.current = event.camera;
  };

  const activeTool = () => TOOL_REGISTRY[useToolStore.getState().activeTool as ToolType];

  const publishToolHint = () => {
    const { activeTool: toolId, toolHint, setToolHint } = useToolStore.getState();
    const nextHint = getToolHint(toolId);
    if (nextHint !== toolHint) setToolHint(nextHint);
  };

  // Hit tests per second, for verifying that the pointer path really is frame-bound
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;
    (window as any).__hitQueryCount = () => hitManager.queryCount;
  }, []);

  const publishHoveredId = (id: string | null) => {
    if (useToolStore.getState().hoveredId !== id) useToolStore.getState().setHoveredId(id);
  };

  // One hit test per frame at most, regardless of pointer event rate
  useFrame(() => {
    if (!mouseInsideRef.current) {
      previewState.spec = null;
      previewState.hoverPoint = null;
      publishHoveredId(null);
      return;
    }
    const ctx = buildContext();

    if (movePendingRef.current) {
      movePendingRef.current = false;
      activeTool()?.onPointerMove(ctx);
    }

    previewState.spec = activeTool()?.getPreview(ctx) ?? null;
    previewState.hoverPoint = ctx.hit ? getSmartPoint(ctx).pos : null;
    publishHoveredId(ctx.hit?.id ?? null);
  });

  return (
    <group>
      <mesh
        visible={false}
        onPointerDown={(e) => {
          e.stopPropagation();
          trackPointer(e);

          const now = performance.now();
          const last = lastPointerRef.current;
          const isDoubleClick =
            !!last &&
            now - last.time < DOUBLE_CLICK_MS &&
            Math.hypot(e.clientX - last.x, e.clientY - last.y) < DOUBLE_CLICK_PX;
          // Consuming the pair resets tracking, so a third click starts a fresh pair
          lastPointerRef.current = isDoubleClick ? null : { time: now, x: e.clientX, y: e.clientY };

          const { settingsPanel, closeSettingsPanel, openSettingsPanel } = useToolStore.getState();

          if (isDoubleClick) {
            const ctx = buildContext(e);
            if (ctx.hit) openSettingsPanel(ctx.hit.id, getSmartPoint(ctx).pos);
            else closeSettingsPanel();
            return;
          }

          if (settingsPanel) {
            const ctx = buildContext(e);
            if (ctx.hit?.id !== settingsPanel.id) closeSettingsPanel();
          }

          if (useToolStore.getState().activeTool === 'move') {
            useToolStore.getState().setIsDragging(true);
          }
          activeTool()?.onPointerDown(buildContext(e));
          publishToolHint();
        }}
        onPointerMove={(e) => {
          trackPointer(e);
          movePendingRef.current = true;
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          trackPointer(e);
          if (useToolStore.getState().activeTool === 'move') {
            useToolStore.getState().setIsDragging(false);
          }
          activeTool()?.onPointerUp(buildContext(e));
          publishToolHint();
        }}
        onPointerLeave={() => {
          mouseInsideRef.current = false;
          movePendingRef.current = false;
        }}
      >
        <planeGeometry args={[1000, 1000]} />

        <meshBasicMaterial side={THREE.DoubleSide} transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
};
