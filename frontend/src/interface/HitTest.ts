import * as THREE from 'three';
import { IGeoElement } from './GeoElement';

export interface IHitResult {
  type: string;
  id: string;
  priority: number;
  /// World-space distance from the probe to the snapped position
  distance: number;
  data?: any;
  label: string;
}

export interface IHitContext {
  point: THREE.Vector3;
  threshold: number;
  zoom: number;
  elements: Map<string, IGeoElement>;
}

export interface IProjection {
  x: number;
  y: number;
}

export interface IHitStrategy {
  readonly priority: number;
  readonly supportedTypes: string[];
  collectCandidate(ctx: IHitContext, out: IHitResult[]): void;
  project(ownerId: string, x: number, y: number): IProjection | null;
  updateIndex(id: string, data: any): void;
  removeFromIndex(id: string): void;
  refine?(ownerId: string, x: number, y: number, radius: number): IProjection | null;
}
