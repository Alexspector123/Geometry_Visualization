// Utility for world space logical calculation
import type { IViewportData } from '@/components/common/grid/Grid';

type Viewport = IViewportData | null | undefined;
type Vec3Point = { x: number; y: number; z?: number };

const NO_OFFSET: readonly [number, number, number] = [0, 0, 0];

// 3D content is drawn as world = offset + scale * logical
export const viewportScale = (viewport: Viewport): number => viewport?.scale || 1;

export const viewportOffset = (viewport: Viewport): readonly [number, number, number] =>
  viewport?.offset ?? NO_OFFSET;

export const logicalToWorld = (
  point: Vec3Point,
  viewport: Viewport,
): { x: number; y: number; z: number } => {
  const scale = viewportScale(viewport);
  const offset = viewportOffset(viewport);
  return {
    x: offset[0] + point.x * scale,
    y: offset[1] + point.y * scale,
    z: offset[2] + (point.z ?? 0) * scale,
  };
};

export const worldToLogical = (
  point: Vec3Point,
  viewport: Viewport,
): { x: number; y: number; z: number } => {
  const scale = viewportScale(viewport);
  const offset = viewportOffset(viewport);
  return {
    x: (point.x - offset[0]) / scale,
    y: (point.y - offset[1]) / scale,
    z: ((point.z ?? 0) - offset[2]) / scale,
  };
};
