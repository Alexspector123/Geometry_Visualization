import { hitManager } from '@/features/plotting-tool/hit/HitTestManager';
import { IGeoElement } from '@/interface/GeoElement';
import { useCanvasStore } from '@/stores/canvasStore';
import { ElementType } from '@/util';
import { evaluateGeoExpression } from '@/util/evaluateGeoExpression';
import { getNextAvailableLabel } from '@/util/labelGenerator';
import { formatDefinition, isValidLabel, renameLabel } from '@/util/labelHandler';
import { create } from 'zustand';

interface IGeoState {
  elements: Map<string, IGeoElement>;
  getLabelById: (id: string) => string | undefined;
  getNextAvailableLabel: (type: ElementType, skipId?: string) => string;
  addElement: (el: IGeoElement) => any;
  updateElement: (id: string, newParams: any, commit?: boolean) => void;
  moveElement: (
    id: string,
    delta: { x: number; y: number; z: number },
    cursor?: { x: number; y: number },
    commit?: boolean,
  ) => void;
  removeElement: (id: string) => void;
  syncElement: (id: string) => void;
}

const recomputeDescendants = (
  rootId: string,
  elements: Map<string, IGeoElement>,
  commit = true,
) => {
  const visited = new Set<string>([rootId]);
  const queue = [...(elements.get(rootId)?.children ?? [])];

  while (queue.length) {
    const childId = queue.shift()!;
    if (visited.has(childId)) continue;
    visited.add(childId);

    const child = elements.get(childId);
    if (!child) continue;

    const result = evaluateGeoExpression(child.definition, elements, child.params, commit);
    if (!result.error && result.params) {
      const updated = { ...child, params: result.params, parents: result.parentIds };
      elements.set(childId, updated);
      hitManager.unlink(childId, child.type, child.dimension ?? '2D');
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
        // A mid-typing parse error must not blank a working element
        params: result.params ?? (result.error ? (oldElement?.params ?? el.params) : null),
        parents: result.parentIds,
        children: oldElement?.children ?? el.children ?? [],
        dimension:
          oldElement?.dimension ?? el.dimension ?? (useCanvasStore.getState().is3D ? '3D' : '2D'),
      };

      uiResult = {
        ...result,
        label,
        fullDisplay: formatDefinition(label, result.definition, result.isImplicit),
      };

      hitManager.unlink(finalEl.id, el.type, oldElement?.dimension ?? finalEl.dimension);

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
  updateElement: (id: string, updates: Partial<IGeoElement>, commit = true) => {
    const { elements } = get();

    const newElements = new Map(elements);
    const internalUpdate = (targetId: string, targetUpdates: Partial<IGeoElement>) => {
      const el = newElements.get(targetId);
      if (!el) return;

      hitManager.unlink(targetId, el.type, el.dimension ?? '2D');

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
          const result = evaluateGeoExpression(child.definition, newElements, child.params, commit);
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
  moveElement: (
    id: string,
    delta: { x: number; y: number; z: number },
    cursor?: { x: number; y: number },
    commit = false,
  ) => {
    const { elements } = get();
    const el = elements.get(id);
    if (!el?.params) return;

    if (el.type === 'POINT') {
      const movedX = el.params.x + delta.x;
      const movedY = el.params.y + delta.y;

      const host = el.definition.startsWith('PointOn(') ? elements.get(el.parents[0]) : undefined;

      if (host) {
        const probe = cursor ?? { x: movedX, y: movedY };
        const projected = hitManager.project(
          host.id,
          host.type,
          host.dimension ?? '2D',
          probe.x,
          probe.y,
        );

        if (!projected) return;

        get().updateElement(
          id,
          {
            definition: `PointOn(${host.label}, ${projected.x}, ${projected.y})`,
            params: { x: projected.x, y: projected.y, z: 0 },
          },
          commit,
        );
        return;
      }

      if (el.parents.length === 0 || el.definition.startsWith('Point(')) {
        get().updateElement(
          id,
          {
            definition: `Point(${movedX}, ${movedY})`,
            params: { x: movedX, y: movedY, z: 0 },
          },
          commit,
        );
        return;
      }
    }

    if (el.parents.length > 0) {
      el.parents.forEach((parentId) => {
        const parent = elements.get(parentId);
        if (parent && parent.type === 'POINT') {
          get().moveElement(parentId, delta, undefined, commit);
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
        if (el) hitManager.unlink(targetId, el.type, el.dimension ?? '2D');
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
    const result = evaluateGeoExpression(el.definition, newElements, el.params);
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
