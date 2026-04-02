import { hitManager } from '@/features/plotting-tool/hit/HitTestManager';
import { projectPointToElement } from '@/features/plotting-tool/snapToObject/projectPoint';
import { GeoElement } from '@/interface/GeoElement';
import { ElementType } from '@/util';
import { evaluateGeoExpression } from '@/util/evaluateGeoExpression';
import { getNextAvailableLabel } from '@/util/labelGenerator';
import { formatDefinition, renameLabel } from '@/util/labelHandler';
import { create } from 'zustand';

interface GeoState {
  elements: Map<string, GeoElement>;
  getLabelById: (id: string) => string | undefined;
  getNextAvailableLabel: (type: ElementType) => string;
  addElement: (el: GeoElement) => void;
  updateElement: (id: string, newParams: any) => void;
  moveElement: (id: string, delta: { x: number; y: number; z: number }) => void;
  removeElement: (id: string) => void;
  syncElement: (id: string) => void;
}

export const useGeoStore = create<GeoState>()((set, get) => ({
  elements: new Map<string, GeoElement>(),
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
    let uiResult: any = null;
    set((state) => {
      const newElements = new Map(state.elements);

      const result = evaluateGeoExpression(el.definition, newElements, get().getNextAvailableLabel);
      if (!result) return state;

      uiResult = {
        ...result,
        fullDisplay: formatDefinition(result.label, result.definition, result.isImplicit),
      };

      const oldElement = newElements.get(el.id);
      const newLabel = result.label || el.label;
      const oldLabel = oldElement?.label;

      if (oldElement && oldLabel && newLabel && oldLabel !== newLabel) {
        oldElement.children.forEach((childId) => {
          const child = newElements.get(childId);
          if (child) {
            const updatedDefinition = renameLabel(child.definition, oldLabel, newLabel);
            newElements.set(childId, {
              ...child,
              definition: updatedDefinition,
            });
          }
        });
      }

      const finalEl: GeoElement = {
        ...el,
        label: result.label,
        definition: result.definition,
        type: result?.type || el.type,
        subType: result?.subType || el.subType,
        params: result?.params || el.params,
        parents: result?.parentIds || [],
      } as GeoElement;

      hitManager.unlink(finalEl.id, el.type);

      finalEl.parents.forEach((parentId) => {
        const parent = newElements.get(parentId);
        if (parent) {
          if (!parent.children.includes(finalEl.id)) {
            parent.children.push(finalEl.id);
          }
        }
      });
      newElements.set(finalEl.id, finalEl);
      hitManager.sync(finalEl.id, finalEl);
      return { elements: newElements };
    });
    return uiResult;
  },
  updateElement: (id: string, updates: Partial<GeoElement>) => {
    const { elements } = get();

    const newElements = new Map(elements);
    const internalUpdate = (targetId: string, targetUpdates: Partial<GeoElement>) => {
      const el = newElements.get(targetId);
      if (!el) return;

      hitManager.unlink(targetId, el.type);

      const updated = {
        ...el,
        ...targetUpdates,
        params: targetUpdates.params
          ? { ...(el.params || {}), ...targetUpdates.params }
          : el.params,
      };

      newElements.set(targetId, updated);
      hitManager.sync(targetId, updated);

      el.children.forEach((childId) => {
        const child = newElements.get(childId);
        if (child) {
          const result = evaluateGeoExpression(
            child.definition,
            newElements,
            get().getNextAvailableLabel,
          );
          if (result) {
            internalUpdate(childId, { params: result.params });
          }
        }
      });
    };
    if (updates.definition && !updates.params) {
      get().addElement({ ...elements.get(id), ...updates } as GeoElement);
    } else {
      internalUpdate(id, updates);
      set({ elements: newElements });
    }
  },
  moveElement: (id: string, delta: { x: number; y: number; z: number }) => {
    const { elements } = get();
    const el = elements.get(id);
    if (!el) return;

    if (el.type === 'POINT' && (el.parents.length === 0 || el.definition.startsWith('Point('))) {
      const updatePointX = el.params.x + delta.x;
      const updatePointY = el.params.y + delta.y;
      if (el.params.attachedTo) {
        const parentLabel = el.params.attachedTo;
        const parent = Array.from(elements.values()).find((e) => e.label === parentLabel);
        if (parent) {
          const projectedPos = projectPointToElement(
            { x: updatePointX, y: updatePointY, z: 0 },
            parent.params,
          );
          get().updateElement(id, {
            params: { ...projectedPos, z: 0, attachedTo: parentLabel },
          });
          return;
        }
      }
      const newParams = {
        x: updatePointX,
        y: updatePointY,
        z: 0,
      };
      const newDefinition = `Point(${updatePointX.toFixed(2)}, ${updatePointY.toFixed(2)})`;
      get().updateElement(id, {
        definition: newDefinition,
        params: newParams,
      });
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
        if (el) hitManager.unlink(targetId, el.type);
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
    const result = evaluateGeoExpression(el.definition, elements, get().getNextAvailableLabel);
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
