import { create } from 'zustand';

export type GeometryTool =
  | 'select'
  | 'point'
  | 'intersect'
  //| 'extrenum'
  //| 'roots'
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
  | 'normalVector'
  | 'polygon'
  | 'circle'
  | 'rotate'
  | 'reflect'
  | 'translate';

export type SettingsPanel = { id: string; anchor: { x: number; y: number; z: number } };

interface IToolState {
  activeTool: GeometryTool;
  selectedId: string | null;
  hoveredId: string | null;
  isDragging: boolean;
  toolHint: string | null;
  settingsPanel: SettingsPanel | null;

  setActiveTool: (tool: IToolState['activeTool']) => void;
  selectObject: (id: string | null) => void;
  setHoveredId: (id: string | null) => void;
  setIsDragging: (val: boolean) => void;
  setToolHint: (hint: string | null) => void;
  openSettingsPanel: (id: string, anchor: SettingsPanel['anchor']) => void;
  closeSettingsPanel: () => void;
}

export const useToolStore = create<IToolState>()((set) => ({
  activeTool: 'select',
  selectedId: null,
  hoveredId: null,
  isDragging: false,
  toolHint: null,
  settingsPanel: null,
  // --------------------------------------------------------------
  setActiveTool: (tool) =>
    set({
      activeTool: tool,
      selectedId: null,
      toolHint: null,
      settingsPanel: null,
    }),
  setToolHint: (hint) => set({ toolHint: hint }),
  selectObject: (id) => set({ selectedId: id }),
  setHoveredId: (id) => set({ hoveredId: id }),
  setIsDragging: (val) =>
    set({
      isDragging: val,
    }),
  openSettingsPanel: (id, anchor) => set({ settingsPanel: { id, anchor } }),
  closeSettingsPanel: () => set({ settingsPanel: null }),
}));
