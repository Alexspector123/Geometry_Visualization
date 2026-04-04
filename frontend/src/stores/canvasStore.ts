import { hitManager } from '@/features/plotting-tool/hit/HitTestManager';
import { IRawOctreeNode, IRawQuadNode } from '@/util';
import { create } from 'zustand';

interface ICanvasState {
  gridStep: number;
  is3D: boolean;
  quadtrees: Record<string, IRawQuadNode>;
  octrees: Record<string, IRawOctreeNode>;
  toggleD: () => void;
  setGridStep: (step: number) => void;
  updateQuadtree: (id: string, tree: IRawQuadNode) => void;
  removeQuadtree: (id: string) => void;
  updateOctree: (id: string, tree: IRawOctreeNode) => void;
  removeOctree: (id: string) => void;
}

export const useCanvasStore = create<ICanvasState>()((set, get) => ({
  gridStep: 1,
  is3D: false,
  quadtrees: {},
  octrees: {},
  // --------------------------------------------------------------
  setGridStep: (step) => set({ gridStep: step }),
  toggleD: () => set((state) => ({ is3D: !state.is3D })),
  // --------------------------------------------------------------
  updateQuadtree: (id, tree) =>
    set((state) => {
      hitManager.sync(id, { type: 'GRAPH', root: tree });

      return {
        quadtrees: { ...state.quadtrees, [id]: tree },
      };
    }),
  removeQuadtree: (id) =>
    set((state) => {
      hitManager.unlink(id, 'GRAPH');

      const newTrees = { ...state.quadtrees };
      delete newTrees[id];
      return { quadtrees: newTrees };
    }),
  // --------------------------------------------------------------
  updateOctree: (id, tree) =>
    set((state) => {
      hitManager.sync(id, { type: 'GRAPH', root: tree });

      return {
        octrees: { ...state.octrees, [id]: tree },
      };
    }),
  removeOctree: (id) =>
    set((state) => {
      hitManager.unlink(id, 'GRAPH');

      const newTrees = { ...state.octrees };
      delete newTrees[id];
      return { octrees: newTrees };
    }),
}));
