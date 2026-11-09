import { IRawQuadNode } from '@/util/geometry';
import * as THREE from 'three';
import { IGeoElement } from './GeoElement';

export interface IHitResult {
  type: string;
  id: string;
  priority: number;
  data?: any;
  label: string;
}

export interface IHitContext {
  point: THREE.Vector3;
  threshold: number;
  zoom: number;
  elements: Map<string, IGeoElement>;
  quadtrees: Record<string, IRawQuadNode>;
}

export interface IHitStrategy {
  readonly priority: number;
  readonly supportedTypes: string[];
  hit(ctx: IHitContext): IHitResult | null;
  updateIndex(id: string, data: any): void;
  removeFromIndex(id: string): void;
}
