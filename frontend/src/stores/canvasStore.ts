import { hitManager } from '@/features/plotting-tool/hit/HitTestManager';
import { ISegmentBuffer } from '@/interface/GraphGeometry';
import { create } from 'zustand';

interface ICanvasState {
  gridStep: number;
  is3D: boolean;
  viewRequest: 'xy' | 'xz' | 'yz' | null;
  /// Contour polyline per graph id — the same buffer the renderer draws
  graphSegments: Record<string, ISegmentBuffer>;
  toggleDimension: () => void;
  setDimension: (is3D: boolean) => void;
  setGridStep: (step: number) => void;
  syncGraphGeometry: (id: string, segments: ISegmentBuffer) => void;
  removeGraphGeometry: (id: string) => void;
  requestView: (view: any) => void;
  clearViewRequest: () => void;
}

export const useCanvasStore = create<ICanvasState>()((set) => ({
  gridStep: 1,
  is3D: false,
  graphSegments: {},
  viewRequest: null,
  // --------------------------------------------------------------
  setGridStep: (step) => set({ gridStep: step }),
  toggleDimension: () => set((state) => ({ is3D: !state.is3D })),
  setDimension: (is3D) => set({ is3D }),
  // --------------------------------------------------------------
  syncGraphGeometry: (id, segments) =>
    set((state) => {
      hitManager.sync(id, { type: 'GRAPH', segments });

      return {
        graphSegments: { ...state.graphSegments, [id]: segments },
      };
    }),
  removeGraphGeometry: (id) =>
    set((state) => {
      hitManager.unlink(id, 'GRAPH');

      const remaining = { ...state.graphSegments };
      delete remaining[id];
      return { graphSegments: remaining };
    }),
  // --------------------------------------------------------------
  requestView: (view) => set({ viewRequest: view }),
  clearViewRequest: () => set({ viewRequest: null }),
}));
