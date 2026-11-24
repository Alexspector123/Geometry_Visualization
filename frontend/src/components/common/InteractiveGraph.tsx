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

export const InteractiveGraph = ({
  viewportRef,
}: {
  viewportRef: React.RefObject<IViewportData>;
}) => {
  const { elements, ...geoActions } = useGeoStore();
  const { is3D, gridStep } = useCanvasStore();
  const { selectedId, ...toolActions } = useToolStore();
  const { activeTool } = toolActions;

  const buildContext = (e: ThreeEvent<MouseEvent>): InteractionContext => {
    const zoom = viewportRef.current?.zoom || 40;
    const pickRadius = THRESHOLD / zoom;

    let hit: IHitResult | null | undefined;

    return {
      point: e.point,
      screenPoint: { x: e.clientX, y: e.clientY },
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
      data: { gridStep, zoom, elements },
    };
  };

  const currentTool = TOOL_REGISTRY[activeTool as ToolType];

  return (
    <group>
      <mesh
        visible={false}
        onPointerDown={(e) => {
          e.stopPropagation();
          if (activeTool === 'move') toolActions.setIsDragging(true);
          currentTool?.onPointerDown(buildContext(e));
        }}
        onPointerMove={(e) => {
          currentTool?.onPointerMove(buildContext(e));
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          if (activeTool === 'move') toolActions.setIsDragging(false);
          currentTool?.onPointerUp?.(buildContext(e));
        }}
      >
        <planeGeometry args={[1000, 1000]} />
      </mesh>
    </group>
  );
};
