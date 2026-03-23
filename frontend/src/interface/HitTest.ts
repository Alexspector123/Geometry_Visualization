import { RawQuadNode } from '@/util/geometry';
import * as THREE from 'three';
import { GeoElement } from './GeoElement';

export interface HitResult {
  type: string;
  id: string;
  priority: number;
  data?: any;
  label: string;
}

export interface HitContext {
  point: THREE.Vector3;
  threshold: number;
  zoom: number;
  elements: Map<string, GeoElement>;
  quadtrees: Record<string, RawQuadNode>;
}

export interface HitStrategy {
  readonly priority: number;
  readonly supportedTypes: string[];
  hit(ctx: HitContext): HitResult | null;
  updateIndex(id: string, data: any): void;
  removeFromIndex(id: string): void;
}
