import { PALETTE_SIZE, paletteFor, type ColourMode } from '@/constants/Color';
import { hitManager } from '@/features/plotting-tool/hit/HitTestManager';
import { geometryPaletteFor } from '@/features/plotting/style/geometryStyle';
import { IGeoElement } from '@/interface/GeoElement';
import { useCanvasStore } from '@/stores/canvasStore';
import { ElementType } from '@/util';
import { evaluateGeoExpression } from '@/util/evaluateGeoExpression';
import { getNextAvailableLabel } from '@/util/labelGenerator';
import { formatDefinition, isValidLabel, renameLabel } from '@/util/labelHandler';
import * as THREE from 'three';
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
    cursor?: { x: number; y: number; z?: number },
    ray?: THREE.Ray,
    commit?: boolean,
  ) => void;
  removeElement: (id: string) => void;
  syncElement: (id: string) => void;
  recolorForMode: (mode: ColourMode) => void;
  resetColor: (id: string) => void;
}

const isDarkNow = () =>
  typeof document === 'undefined' ? true : document.documentElement.classList.contains('dark');

/// The colour an element should carry under `mode`, or undefined to leave it be
const colorUnderMode = (el: IGeoElement, mode: ColourMode): string | undefined => {
  if (el.colorPinned) return undefined;
  if (el.colorRole) return geometryPaletteFor(mode, isDarkNow())[el.colorRole];
  if (el.colorIndex === undefined) return undefined;
  return paletteFor(mode)[el.colorIndex % PALETTE_SIZE];
};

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

    const result = evaluateGeoExpression(
      child.definition,
      elements,
      child.params,
      child.dimension,
      commit,
    );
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

      const result = evaluateGeoExpression(el.definition, newElements, undefined, el.dimension);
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
        params: result.params ?? (result.error ? (oldElement?.params ?? el.params) : null),
        parents: result.parentIds,
        children: oldElement?.children ?? el.children ?? [],
        dimension:
          oldElement?.dimension ?? el.dimension ?? (useCanvasStore.getState().is3D ? '3D' : '2D'),
        color:
          colorUnderMode(el, useCanvasStore.getState().colourMode) ||
          el.color ||
          oldElement?.color ||
          '',
      };

      uiResult = {
        ...result,
        label,
        fullDisplay: formatDefinition(label, result.definition, result.isImplicit),
      };

      // Unlink under the type it was indexed with
      hitManager.unlink(
        finalEl.id,
        oldElement?.type ?? el.type,
        oldElement?.dimension ?? finalEl.dimension,
      );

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
          const result = evaluateGeoExpression(
            child.definition,
            newElements,
            child.params,
            child.dimension,
            commit,
          );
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
    cursor?: { x: number; y: number; z?: number },
    ray?: THREE.Ray,
    commit = false,
  ) => {
    const { elements } = get();
    const el = elements.get(id);
    if (!el?.params) return;

    if (el.type === 'POINT') {
      const movedX = el.params.x + delta.x;
      const movedY = el.params.y + delta.y;
      const movedZ = (el.params.z ?? 0) + delta.z;

      const host = el.definition.startsWith('PointOn(') ? elements.get(el.parents[0]) : undefined;

      if (host) {
        const is3D = (host.dimension ?? '2D') === '3D';
        // Use the logical cursor as a fallback; 3D projection prefers the ray when available
        const probe = cursor ?? { x: movedX, y: movedY, z: movedZ };
        const projected = hitManager.project(
          host.id,
          host.type,
          host.dimension ?? '2D',
          probe.x,
          probe.y,
          is3D ? (probe.z ?? movedZ) : undefined,
          ray,
        );

        if (!projected) return;

        const finalPosition = commit
          ? (hitManager.refine(
              host.id,
              host.type,
              host.dimension ?? '2D',
              projected.x,
              projected.y,
              is3D ? (projected.z ?? 0) : null,
              0.1,
            ) ?? projected)
          : projected;

        get().updateElement(
          id,
          {
            definition: is3D
              ? `PointOn(${host.label}, ${projected.x}, ${projected.y}, ${projected.z ?? 0})`
              : `PointOn(${host.label}, ${projected.x}, ${projected.y})`,
            params: { x: finalPosition.x, y: finalPosition.y, z: finalPosition.z ?? 0 },
          },
          commit,
        );
        return;
      }

      if (el.parents.length === 0 || el.definition.startsWith('Point(')) {
        const is3D = (el.dimension ?? '2D') === '3D';
        get().updateElement(
          id,
          {
            definition: is3D
              ? `Point(${movedX}, ${movedY}, ${movedZ})`
              : `Point(${movedX}, ${movedY})`,
            params: { x: movedX, y: movedY, z: is3D ? movedZ : 0 },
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
          get().moveElement(parentId, delta, undefined, ray, commit);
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
    const result = evaluateGeoExpression(el.definition, newElements, el.params, el.dimension);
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

  // --------------------------------------------------------------
  // Repaints all elements that follows a palette
  recolorForMode: (mode: ColourMode) => {
    const { elements } = get();
    let changed = false;
    const newElements = new Map(elements);

    elements.forEach((el, id) => {
      const next = colorUnderMode(el, mode);
      if (!next || next === el.color) return;
      newElements.set(id, { ...el, color: next });
      changed = true;
    });

    if (changed) set({ elements: newElements });
  },

  // Lifts a manual colour and hands the element back to the palette
  resetColor: (id: string) => {
    const { elements } = get();
    const el = elements.get(id);
    if (!el) return;

    const unpinned = { ...el, colorPinned: false };
    const next = colorUnderMode(unpinned, useCanvasStore.getState().colourMode);
    if (!next) return;

    set({ elements: new Map(elements).set(id, { ...unpinned, color: next }) });
  },
}));
