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

interface IToolState {
  activeTool: GeometryTool;
  selectedId: string | null;
  isDragging: boolean;

  setActiveTool: (tool: IToolState['activeTool']) => void;
  selectObject: (id: string | null) => void;
  setIsDragging: (val: boolean) => void;
}

export const useToolStore = create<IToolState>()((set) => ({
  activeTool: 'select',
  selectedId: null,
  isDragging: false,
  // --------------------------------------------------------------
  setActiveTool: (tool) =>
    set({
      activeTool: tool,
      selectedId: null,
    }),
  selectObject: (id) => set({ selectedId: id }),
  setIsDragging: (val) =>
    set({
      isDragging: val,
    }),
}));
