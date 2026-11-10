'use client';

import { THRESHOLD } from '@/constants/Threshold';
import { hitManager } from '@/features/plotting-tool/hit/HitTestManager';
import { TOOL_REGISTRY, ToolType } from '@/features/plotting-tool/tools/ToolManager';
import { IHitResult } from '@/interface/HitTest';
import { InteractionContext } from '@/interface/Tool';
import { useCanvasStore } from '@/stores';
import { useGeoStore } from '@/stores/geoStore';
import { useToolStore } from '@/stores/toolStore';
import { ThreeEvent } from '@react-three/fiber';
import { IViewportData } from './grid/Grid';

const DEFAULT_ZOOM = 40;

export const InteractiveGraph = ({
  viewportRef,
}: {
  viewportRef: React.RefObject<IViewportData>;
}) => {
  const activeTool = useToolStore((state) => state.activeTool);
  const is3D = useCanvasStore((state) => state.is3D);

  const buildContext = (e: ThreeEvent<MouseEvent>): InteractionContext => {
    const { elements, ...geoActions } = useGeoStore.getState();
    const { selectedId, ...toolActions } = useToolStore.getState();
    const { quadtrees, octrees, gridStep } = useCanvasStore.getState();

    const zoom = viewportRef.current?.zoom || DEFAULT_ZOOM;
    const pickRadius = THRESHOLD / zoom;

    // One hit test per pointer event, shared by the tool and every helper it calls (addPoint, getSmartPoint)
    let hit: IHitResult | null | undefined;

    return {
      point: e.point,
      screenPoint: { x: e.clientX, y: e.clientY },
      ray: e.ray,
      is3D,
      event: e,
      get hit() {
        if (hit === undefined) {
          hit = hitManager.hit({ point: e.point, threshold: pickRadius, zoom, elements });
        }
        return hit;
      },
      pickRadius,
      actions: { ...toolActions, ...geoActions },
      data: { quadtrees, octrees, gridStep, zoom, elements },
    };
  };

  const currentTool = TOOL_REGISTRY[activeTool as ToolType];

  return (
    <group>
      <mesh
        visible={false}
        onPointerDown={(e) => {
          e.stopPropagation();
          if (activeTool === 'move') useToolStore.getState().setIsDragging(true);
          currentTool?.onPointerDown(buildContext(e));
        }}
        onPointerMove={(e) => {
          currentTool?.onPointerMove(buildContext(e));
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          if (activeTool === 'move') useToolStore.getState().setIsDragging(false);
          currentTool?.onPointerUp?.(buildContext(e));
        }}
      >
        <planeGeometry args={[1000, 1000]} />
      </mesh>
    </group>
  );
};
