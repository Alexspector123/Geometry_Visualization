import { ElementType } from '@/util';
import { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { IGeoElement } from './GeoElement';
import { IHitResult } from './HitTest';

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
    updateElement: (id: string, newParams: any) => void;
    moveElement: (
      id: string,
      delta: { x: number; y: number; z: number },
      cursor?: { x: number; y: number },
    ) => void;
    removeElement: (id: string) => void;
    selectObject: (id: string | null) => void;
  };
  data: {
    gridStep: number;
    zoom: number;
    elements: Map<string, IGeoElement>;
  };
}

export abstract class BaseTool {
  abstract id: string;
  abstract label: string;

  onPointerDown(ctx: InteractionContext): void {}
  onPointerMove(ctx: InteractionContext): void {}
  onPointerUp(ctx: InteractionContext): void {}
  onKeyDown(key: string, ctx: InteractionContext): void {}

  onDeactivate(): void {}
}
