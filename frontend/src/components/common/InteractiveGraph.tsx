'use client';

import { THRESHOLD } from '@/constants/Threshold';
import { hitManager } from '@/features/plotting-tool/hit/HitTestManager';
import { previewState } from '@/features/plotting-tool/preview/previewState';
import { TOOL_REGISTRY, ToolType } from '@/features/plotting-tool/tools/ToolManager';
import { IGeoElement } from '@/interface/GeoElement';
import { IHitResult } from '@/interface/HitTest';
import { InteractionContext } from '@/interface/Tool';
import { useCanvasStore } from '@/stores';
import { useGeoStore } from '@/stores/geoStore';
import { useToolStore } from '@/stores/toolStore';
import { getSmartPoint } from '@/util';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { IViewportData } from './grid/Grid';

interface IHitCache {
  x: number;
  y: number;
  zoom: number;
  elements: Map<string, IGeoElement>;
  hit: IHitResult | null;
}

export const InteractiveGraph = ({
  viewportRef,
}: {
  viewportRef: React.RefObject<IViewportData>;
}) => {
  // Latest pointer position, written on the DOM event and consumed one per frame
  const probe = useRef(new THREE.Vector3());
  const screenProbe = useRef({ x: 0, y: 0 });
  const movePendingRef = useRef(false);
  const hitCacheRef = useRef<IHitCache | null>(null);

  // Check the mouse interacts in canvas or not
  const mouseInsideRef = useRef(false);

  const resolveHit = (
    zoom: number,
    pickRadius: number,
    elements: Map<string, IGeoElement>,
  ): IHitResult | null => {
    const cache = hitCacheRef.current;
    const point = probe.current;

    if (
      cache &&
      cache.x === point.x &&
      cache.y === point.y &&
      cache.zoom === zoom &&
      cache.elements === elements
    ) {
      return cache.hit;
    }

    const hit = hitManager.hit({ point, threshold: pickRadius, zoom, elements });
    hitCacheRef.current = { x: point.x, y: point.y, zoom, elements, hit };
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
        return resolveHit(zoom, pickRadius, elements);
      },
      hitAll: () =>
        hitManager.hitAll({ point: probe.current, threshold: pickRadius, zoom, elements }),
      pickRadius,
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
  };

  const activeTool = () => TOOL_REGISTRY[useToolStore.getState().activeTool as ToolType];

  // Hit tests per second, for verifying that the pointer path really is frame-bound
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;
    (window as any).__hitQueryCount = () => hitManager.queryCount;
  }, []);

  // One hit test per frame at most, regardless of pointer event rate
  useFrame(() => {
    if (!mouseInsideRef.current) {
      previewState.spec = null;
      previewState.hoverPoint = null;
      return;
    }
    const ctx = buildContext();

    if (movePendingRef.current) {
      movePendingRef.current = false;
      activeTool()?.onPointerMove(ctx);
    }

    previewState.spec = activeTool()?.getPreview(ctx) ?? null;
    previewState.hoverPoint = ctx.hit ? getSmartPoint(ctx).pos : null;
  });

  return (
    <group>
      <mesh
        visible={false}
        onPointerDown={(e) => {
          e.stopPropagation();
          trackPointer(e);
          if (useToolStore.getState().activeTool === 'move') {
            useToolStore.getState().setIsDragging(true);
          }
          activeTool()?.onPointerDown(buildContext(e));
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
        }}
        onPointerLeave={() => {
          mouseInsideRef.current = false;
          movePendingRef.current = false;
        }}
      >
        <planeGeometry args={[1000, 1000]} />
      </mesh>
    </group>
  );
};
