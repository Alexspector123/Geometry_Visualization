import type { IViewportData } from '@/components/common/grid/Grid';
import * as THREE from 'three';
import { Dimension, IGeoElement } from './GeoElement';

export interface IHitResult {
  type: string;
  id: string;
  priority: number;
  /// World-space distance from the probe to the snapped position
  distance: number;
  data?: any;
  label: string;
}

export interface IRendererHandles {
  gl: THREE.WebGLRenderer;
  camera: THREE.Camera;
}

export interface IHitContext {
  point: THREE.Vector3;
  threshold: number;
  zoom: number;
  elements: Map<string, IGeoElement>;
  is3D: boolean;
  ray?: THREE.Ray;
  renderer?: IRendererHandles;
  // 3D only: the scale/offset that maps logical coordinates to world space
  viewport?: IViewportData | null;
  // Native client coordinates of the pointer, for pixel-accurate GPU id-picking
  screenPoint?: { x: number; y: number };
}

export interface IProjection {
  x: number;
  y: number;
  z?: number;
}

export interface IHitStrategy {
  readonly priority: number;
  readonly supportedTypes: string[];
  readonly dimension: Dimension;
  collectCandidate(ctx: IHitContext, out: IHitResult[]): void;
  project(
    ownerId: string,
    x: number,
    y: number,
    z?: number,
    ray?: THREE.Ray,
    viewport?: IViewportData | null,
  ): IProjection | null;
  updateIndex(id: string, data: any): void;
  removeFromIndex(id: string): void;
  refine?(
    ownerId: string,
    x: number,
    y: number,
    z: number | null,
    radius: number,
  ): IProjection | null;
}
