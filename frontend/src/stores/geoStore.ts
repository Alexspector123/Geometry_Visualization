import { hitManager } from '@/features/plotting-tool/hit/HitTestManager';
import { GeoElement } from '@/interface/GeoElement';
import { ElementType } from '@/util';
import { evaluateGeoExpression } from '@/util/evaluateGeoExpression';
import { RawQuadNode } from '@/util/geometry';
import { getNextAvailableLabel } from '@/util/labelGenerator';
import { create } from 'zustand';

interface GeoState {
  gridStep: number;
  is3D: boolean;
  quadtrees: Record<string, RawQuadNode>;
  elements: Map<string, GeoElement>;
  toggleD: () => void;
  setGridStep: (step: number) => void;
  updateQuadtree: (id: string, tree: RawQuadNode) => void;
  removeQuadtree: (id: string) => void;
  getLabelById: (id: string) => string | undefined;
  getNextAvailableLabel: (type: ElementType) => string;
  addElement: (el: GeoElement) => void;
  updateElement: (id: string, newParams: any) => void;
  moveElement: (id: string, delta: { x: number; y: number; z: number }) => void;
  removeElement: (id: string) => void;
  syncElement: (id: string) => void;
}

export const useGeoStore = create<GeoState>()((set, get) => ({
  gridStep: 1,
  is3D: false,
  quadtrees: {},
  elements: new Map<string, GeoElement>(),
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
  getLabelById: (id: string) => {
    const { elements } = get();
    return elements.get(id)?.label;
  },
  getNextAvailableLabel: (type: ElementType) => {
    const { elements } = get();
    const existingElements = Array.from(elements.values()).filter(
      (el) => el !== null && el !== undefined,
    );

    return getNextAvailableLabel(type, existingElements);
  },
  // --------------------------------------------------------------
  addElement: (el: GeoElement) => {
    set((state) => {
      const newElements = new Map(state.elements);

      const result = evaluateGeoExpression(el.definition, newElements);

      const finalEl: GeoElement = {
        ...el,
        type: result?.type || el.type,
        subType: result?.subType || el.subType,
        params: result?.params || el.params,
        parents: result?.parentIds || [],
      } as GeoElement;
      hitManager.sync(finalEl.id, finalEl);

      finalEl.parents.forEach((parentId) => {
        const parent = newElements.get(parentId);
        if (parent) {
          if (!parent.children.includes(finalEl.id)) {
            parent.children.push(finalEl.id);
          }
        }
      });
      newElements.set(finalEl.id, finalEl);
      return { elements: newElements };
    });
  },
  updateElement: (id: string, newParams: any) => {
    const { elements } = get();
    const element = elements.get(id);
    if (!element) return;

    const updatedElement = { ...element, params: newParams };
    hitManager.sync(id, updatedElement);
    elements.set(id, updatedElement);

    element.children.forEach((childId: string) => {
      const child = elements.get(childId);
      if (child) {
        const result = evaluateGeoExpression(child.definition, elements);
        if (result) {
          get().updateElement(childId, result.params);
        }
      }
    });

    set({ elements: new Map(elements) });
  },
  moveElement: (id: string, delta: { x: number; y: number; z: number }) => {
    const { elements } = get();
    const el = elements.get(id);
    if (!el) return;

    if (el.type === 'POINT' && (el.parents.length === 0 || el.definition.startsWith('Point('))) {
      const newParams = {
        x: el.params.x + delta.x,
        y: el.params.y + delta.y,
        z: 0,
      };
      get().updateElement(id, newParams);
    } else if (el.parents.length > 0) {
      el.parents.forEach((parentId) => {
        const parent = elements.get(parentId);
        if (parent && parent.type === 'POINT') {
          get().moveElement(parentId, delta);
        }
      });
    }
  },
  removeElement: (id: string) => {
    set((state) => {
      const newElements = new Map(state.elements);
      const toDelete = new Set([id]);

      // Get Children ID
      const collectChildren = (targetId: string) => {
        const el = newElements.get(targetId);
        if (el) hitManager.unlink(id, el.type);
        el?.children.forEach((childId) => {
          toDelete.add(childId);
          collectChildren(childId);
        });
      };

      collectChildren(id);

      toDelete.forEach((targetId) => {
        const el = newElements.get(targetId);
        if (el) {
          el.parents.forEach((parentId) => {
            if (!toDelete.has(parentId)) {
              const parent = newElements.get(parentId);
              if (parent) {
                parent.children = parent.children.filter((cId) => cId !== targetId);
              }
            }
          });
        }
      });

      toDelete.forEach((targetId) => newElements.delete(targetId));

      return { elements: newElements };
    });
  },
  syncElement: (id: string) => {
    const { elements } = get();
    const el = elements.get(id);
    if (!el) return;

    // Re-calculate params based on current Expression and Pool
    const result = evaluateGeoExpression(el.definition, elements);
    if (result) {
      const updatedElement = {
        ...el,
        params: result.params,
        parents: result.parentIds,
        type: result.type,
        subType: result.subType,
      };
      elements.set(id, updatedElement);
    }
    el.children.forEach((childId) => get().syncElement(childId));
    set({ elements: new Map(elements) });
  },
}));
