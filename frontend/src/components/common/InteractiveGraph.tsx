'use client';

'use client';

import { TOOL_REGISTRY, ToolType } from '@/features/plotting-tool/tools/ToolManager';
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
  const { is3D, quadtrees, gridStep } = useCanvasStore();
  const { selectedId, ...toolActions } = useToolStore();
  const { activeTool } = toolActions;
  const { zoom } = viewportRef?.current;

  const getContext = (e: ThreeEvent<MouseEvent>): InteractionContext => ({
    point: e.point,
    screenPoint: { x: e.clientX, y: e.clientY },
    is3D,
    event: e,
    actions: { ...toolActions, ...geoActions },
    data: { quadtrees, gridStep, zoom, elements },
  });
  const currentTool = TOOL_REGISTRY[activeTool as ToolType];

  return (
    <group>
      <mesh
        visible={false}
        onPointerDown={(e) => {
          e.stopPropagation();
          if (activeTool === 'move') toolActions.setIsDragging(true);
          currentTool?.onPointerDown(getContext(e));
        }}
        onPointerMove={(e) => {
          currentTool?.onPointerMove(getContext(e));
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          if (activeTool === 'move') toolActions.setIsDragging(false);
          currentTool?.onPointerUp?.(getContext(e));
        }}
      >
        <planeGeometry args={[1000, 1000]} />
      </mesh>
    </group>
  );
};
