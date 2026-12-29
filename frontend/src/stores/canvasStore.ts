import type { ColourMode } from '@/constants/Color';
import { hitManager } from '@/features/plotting-tool/hit/HitTestManager';
import { Dimension, IGeoElement } from '@/interface/GeoElement';
import { ISegmentBuffer } from '@/interface/GraphGeometry';
import { create } from 'zustand';

interface ICanvasState {
  gridStep: number;
  is3D: boolean;
  viewRequest: 'xy' | 'xz' | 'yz' | null;
  // The 3D grid monitors to drop zoom pivot
  viewEpoch: number;
  // Request for bounds customization
  viewBoxRequest: IViewBoxRequest | null;
  /// Contour polyline per graph id — the same buffer the renderer draws
  graphSegments: Record<string, ISegmentBuffer>;
  thickLines: boolean;
  colourMode: ColourMode;
  toggleDimension: () => void;
  setDimension: (is3D: boolean) => void;
  setGridStep: (step: number) => void;
  setThickLines: (v: boolean) => void;
  setColourMode: (mode: ColourMode) => void;
  syncGraphGeometry: (id: string, segments: ISegmentBuffer) => void;
  removeGraphGeometry: (id: string) => void;
  requestView: (view: any) => void;
  clearViewRequest: () => void;
  requestViewBox: (box: IViewBoxRequest) => void;
  clearViewBoxRequest: () => void;
}

export interface IViewBoxRequest {
  x?: [number, number];
  y?: [number, number];
  z?: [number, number];
}

export const useCanvasStore = create<ICanvasState>()((set) => ({
  gridStep: 1,
  is3D: false,
  graphSegments: {},
  viewRequest: null,
  viewEpoch: 0,
  viewBoxRequest: null,
  thickLines: false,
  colourMode: 'default',
  // --------------------------------------------------------------
  setGridStep: (step) => set({ gridStep: step }),
  toggleDimension: () => set((state) => ({ is3D: !state.is3D })),
  setDimension: (is3D) => set({ is3D }),
  setThickLines: (v) => set({ thickLines: v }),
  setColourMode: (mode) => set({ colourMode: mode }),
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
  requestView: (view) => set((state) => ({ viewRequest: view, viewEpoch: state.viewEpoch + 1 })),
  clearViewRequest: () => set({ viewRequest: null }),
  requestViewBox: (box) => set({ viewBoxRequest: box }),
  clearViewBoxRequest: () => set({ viewBoxRequest: null }),
}));

export const activeDimension = (is3D: boolean): Dimension => (is3D ? '3D' : '2D');

export const isInDimension = (element: Pick<IGeoElement, 'dimension'>, is3D: boolean) =>
  (element.dimension ?? activeDimension(is3D)) === activeDimension(is3D);

export const elementsInDimension = <T extends Pick<IGeoElement, 'dimension'>>(
  elements: T[],
  is3D: boolean,
) => elements.filter((element) => isInDimension(element, is3D));
