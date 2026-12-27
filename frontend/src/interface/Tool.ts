import { IViewportData } from '@/components/common';
import { ElementType } from '@/util';
import { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { subType as GeoSubType, IGeoElement } from './GeoElement';
import { IHitResult } from './HitTest';

export type Vec3 = { x: number; y: number; z: number };

export type PreviewElement =
  | { type: 'point'; point: Vec3 }
  | { type: 'line'; points: [Vec3, Vec3]; subType?: GeoSubType }
  | { type: 'circle'; center: Vec3; radius: number; normalAxis?: number }
  | { type: 'polyline'; points: Vec3[] };

export interface InteractionContext {
  point: THREE.Vector3;
  screenPoint: { x: number; y: number };
  is3D: boolean;
  event?: ThreeEvent<MouseEvent>;
  /// Nearest candidate under the cursor
  hit: IHitResult | null;
  /// Every candidate under the cursor (intersection tool)
  hitAll: () => IHitResult[];
  pickRadius: number;
  actions: {
    getNextAvailableLabel(type: ElementType): string;
    addElement(arg0: IGeoElement): unknown;
    // commit is true when the user has released the mouse button, false for intermediate drag updates
    updateElement: (id: string, newParams: any, commit?: boolean) => void;
    moveElement: (
      id: string,
      delta: { x: number; y: number; z: number },
      cursor?: { x: number; y: number; z: number },
      ray?: THREE.Ray,
      commit?: boolean,
    ) => void;
    removeElement: (id: string) => void;
    selectObject: (id: string | null) => void;
  };
  data: {
    gridStep: number;
    zoom: number;
    elements: Map<string, IGeoElement>;
    viewport: React.RefObject<IViewportData>['current'];
  };
  ray: THREE.Ray | undefined;
  // Apply raycasting near/far bounds and support perspective/orthographic view picking
  camera?: THREE.Camera;
}

export abstract class BaseTool {
  abstract id: string;
  abstract label: string;

  onPointerDown(ctx: InteractionContext): void {}
  onPointerMove(ctx: InteractionContext): void {}
  onPointerUp(ctx: InteractionContext): void {}
  onKeyDown(key: string, ctx: InteractionContext): void {}

  onDeactivate(): void {}

  hint(): string | null {
    return null;
  }

  getPreview(ctx: InteractionContext): PreviewElement | null {
    return null;
  }

  // Params of a point this tool has already placed
  // Passed to getSmartPoint/addPoint as the construction-plane anchor
  // Ensure the next 3D click stays at the same depth as that point
  protected anchorOf(ctx: InteractionContext, ref?: { id: string } | null) {
    return ref ? ctx.data.elements.get(ref.id)?.params : undefined;
  }
}
