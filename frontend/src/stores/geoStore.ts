import { hitManager } from '@/features/plotting-tool/hit/HitTestManager';
//import { projectPointToElement } from '@/features/plotting-tool/snapToObject/projectPoint';
import { IGeoElement } from '@/interface/GeoElement';
import { ElementType } from '@/util';
import { evaluateGeoExpression } from '@/util/evaluateGeoExpression';
import { getNextAvailableLabel } from '@/util/labelGenerator';
import { formatDefinition, isValidLabel, renameLabel } from '@/util/labelHandler';
import { create } from 'zustand';
import { useCanvasStore } from './canvasStore';

interface IGeoState {
  elements: Map<string, IGeoElement>;
  getLabelById: (id: string) => string | undefined;
  getNextAvailableLabel: (type: ElementType, skipId?: string) => string;
  addElement: (el: IGeoElement) => any;
  updateElement: (id: string, newParams: any) => void;
  moveElement: (id: string, delta: { x: number; y: number; z: number }) => void;
  removeElement: (id: string) => void;
  syncElement: (id: string) => void;
}

const recomputeDescendants = (rootId: string, elements: Map<string, IGeoElement>) => {
  const visited = new Set<string>([rootId]);
  const queue = [...(elements.get(rootId)?.children ?? [])];

  while (queue.length) {
    const childId = queue.shift()!;
    if (visited.has(childId)) continue;
    visited.add(childId);

    const child = elements.get(childId);
    if (!child) continue;

    const result = evaluateGeoExpression(child.definition, elements);
    if (!result.error && result.params) {
      const updated = { ...child, params: result.params, parents: result.parentIds };
      elements.set(childId, updated);
      hitManager.unlink(childId, child.type);
      hitManager.sync(childId, updated);
    }
    queue.push(...child.children);
  }
};

export const useGeoStore = create<IGeoState>()((set, get) => ({
  elements: new Map<string, IGeoElement>(),
  // --------------------------------------------------------------
  getLabelById: (id: string) => {
    const { elements } = get();
    return elements.get(id)?.label;
  },
  getNextAvailableLabel: (type: ElementType, skipId?: string) => {
    const { elements } = get();
    const existingElements = Array.from(elements.values()).filter(
      (el) => el !== null && el !== undefined,
    );

    return getNextAvailableLabel(type, existingElements, skipId);
  },
  // --------------------------------------------------------------
  addElement: (el: IGeoElement) => {
    let uiResult: any = null;
    set((state) => {
      const newElements = new Map(state.elements);

      const result = evaluateGeoExpression(el.definition, newElements);
      const oldElement = newElements.get(el.id);

      const label =
        result.label ||
        oldElement?.label ||
        (el.label && isValidLabel(el.label) ? el.label : '') ||
        (result.definition && !result.error
          ? getNextAvailableLabel(result.type, newElements.values(), el.id)
          : '');

      const oldLabel = oldElement?.label;

      if (oldElement && oldLabel && label && oldLabel !== label) {
        oldElement.children.forEach((childId) => {
          const child = newElements.get(childId);
          if (child) {
            newElements.set(childId, {
              ...child,
              definition: renameLabel(child.definition, oldLabel, label),
            });
          }
        });
      }

      const finalEl: IGeoElement = {
        ...el,
        label,
        definition: result.definition,
        isImplicit: result.isImplicit,
        expression: result.expression,
        type: result.definition ? result.type : el.type,
        subType: result.subType ?? el.subType,
        dimension:
          el.dimension ?? oldElement?.dimension ?? (useCanvasStore.getState().is3D ? '3D' : '2D'),
        params: result.params ?? (result.error ? (oldElement?.params ?? el.params) : null),
        parents: result.parentIds,
        children: oldElement?.children ?? el.children ?? [],
      };

      uiResult = {
        ...result,
        label,
        fullDisplay: formatDefinition(label, result.definition, result.isImplicit),
      };

      hitManager.unlink(finalEl.id, el.type);

      (oldElement?.parents ?? []).forEach((parentId) => {
        if (finalEl.parents.includes(parentId)) return;
        const parent = newElements.get(parentId);
        if (parent) {
          newElements.set(parentId, {
            ...parent,
            children: parent.children.filter((cId) => cId !== finalEl.id),
          });
        }
      });

      finalEl.parents.forEach((parentId) => {
        const parent = newElements.get(parentId);
        if (parent && !parent.children.includes(finalEl.id)) {
          newElements.set(parentId, {
            ...parent,
            children: [...parent.children, finalEl.id],
          });
        }
      });

      newElements.set(finalEl.id, finalEl);
      hitManager.sync(finalEl.id, finalEl);

      recomputeDescendants(finalEl.id, newElements);
      return { elements: newElements };
    });
    return uiResult;
  },
  updateElement: (id: string, updates: Partial<IGeoElement>) => {
    const { elements } = get();

    const newElements = new Map(elements);
    const internalUpdate = (targetId: string, targetUpdates: Partial<IGeoElement>) => {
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
          const result = evaluateGeoExpression(child.definition, newElements);
          if (!result.error && result.params) {
            internalUpdate(childId, { params: result.params });
          }
        }
      });
    };
    if (updates.definition !== undefined && !updates.params) {
      get().addElement({ ...elements.get(id), ...updates } as IGeoElement);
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
          // const projectedPos = projectPointToElement(
          //   { x: updatePointX, y: updatePointY, z: 0 },
          //   parent.params,
          // );
          // get().updateElement(id, {
          //   params: { ...projectedPos, z: 0, attachedTo: parentLabel },
          // });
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

      const collectChildren = (targetId: string) => {
        const el = newElements.get(targetId);
        if (el) hitManager.unlink(targetId, el.type);
        el?.children.forEach((childId) => {
          if (toDelete.has(childId)) return;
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
                newElements.set(parentId, {
                  ...parent,
                  children: parent.children.filter((cId) => cId !== targetId),
                });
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

    const newElements = new Map(elements);
    // Re-calculate params based on current Expression and Pool
    const result = evaluateGeoExpression(el.definition, newElements);
    if (!result.error) {
      newElements.set(id, {
        ...el,
        params: result.params ?? el.params,
        parents: result.parentIds,
        type: result.type,
        subType: result.subType,
      });
    }
    recomputeDescendants(id, newElements);
    set({ elements: newElements });
  },
}));
