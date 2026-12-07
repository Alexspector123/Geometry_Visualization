import { unregisterCompiled } from '@/core/solvers/compiledCache';
import { hitManager } from '@/features/plotting-tool/hit/HitTestManager';
import { IRawOctreeNode, IRawQuadNode } from '@/util';
import { create } from 'zustand';

interface ICanvasState {
  gridStep: number;
  is3D: boolean;
  viewRequest: 'xy' | 'xz' | 'yz' | null;
  quadtrees: Record<string, IRawQuadNode>;
  octrees: Record<string, IRawOctreeNode>;
  toggleDimension: () => void;
  setDimension: (is3D: boolean) => void;
  setGridStep: (step: number) => void;
  updateQuadtree: (id: string, tree: IRawQuadNode) => void;
  removeQuadtree: (id: string) => void;
  updateOctree: (id: string, tree: IRawOctreeNode) => void;
  removeOctree: (id: string) => void;
  requestView: (view: any) => void;
  clearViewRequest: () => void;
}

export const useCanvasStore = create<ICanvasState>()((set, get) => ({
  gridStep: 1,
  is3D: false,
  quadtrees: {},
  octrees: {},
  viewRequest: null,
  // --------------------------------------------------------------
  setGridStep: (step) => set({ gridStep: step }),
  toggleDimension: () => set((state) => ({ is3D: !state.is3D })),
  setDimension: (is3D) => set({ is3D }),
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
      unregisterCompiled(id);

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
      unregisterCompiled(id);

      const newTrees = { ...state.octrees };
      delete newTrees[id];
      return { octrees: newTrees };
    }),
  // --------------------------------------------------------------
  requestView: (view) => set({ viewRequest: view }),
  clearViewRequest: () => set({ viewRequest: null }),
}));
