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
  previewDraw: {
    points: { x: number; y: number; z: number }[];
    currentPoint: { x: number; y: number; z: number } | null;
  };

  setActiveTool: (tool: IToolState['activeTool']) => void;
  selectObject: (id: string | null) => void;
  setPreview: (data: Partial<IToolState['previewDraw']>) => void;
  setIsDragging: (val: boolean) => void;
}

export const useToolStore = create<IToolState>()((set) => ({
  activeTool: 'select',
  selectedId: null,
  isDragging: false,
  previewDraw: { points: [], currentPoint: null },
  // --------------------------------------------------------------
  setActiveTool: (tool) =>
    set({
      activeTool: tool,
      selectedId: null,
      previewDraw: { points: [], currentPoint: null },
    }),
  selectObject: (id) => set({ selectedId: id }),
  setPreview: (data) =>
    set((state) => ({
      previewDraw: { ...state.previewDraw, ...data },
    })),
  setIsDragging: (val) =>
    set({
      isDragging: val,
    }),
}));
