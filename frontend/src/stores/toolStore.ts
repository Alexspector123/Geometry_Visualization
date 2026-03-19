import { create } from 'zustand';

export type GeometryTool =
  | 'select'
  | 'point'
  | 'intersect'
  | 'extrenum'
  | 'roots'
  | 'move'
  | 'delete'
  | 'angle'
  | 'distance'
  | 'midpoint'
  | 'perpendicularLine'
  | 'parallelLine'
  | 'line'
  | 'segment'
  | 'ray'
  | 'segmentLength'
  | 'vector'
  | 'polygon'
  | 'circle'
  | 'rotate'
  | 'reflect'
  | 'translate';

interface ToolState {
  activeTool: GeometryTool;
  selectedId: string | null;

  setActiveTool: (tool: ToolState['activeTool']) => void;
  selectObject: (id: string | null) => void;
}

export const useToolStore = create<ToolState>()((set) => ({
  activeTool: 'select',
  selectedId: null,
  // --------------------------------------------------------------
  setActiveTool: (tool) => set({ activeTool: tool, selectedId: null }),
  selectObject: (id) => set({ selectedId: id }),
}));
