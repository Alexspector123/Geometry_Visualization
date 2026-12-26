import { BOX_WORLD_SIZE } from '@/components/common/grid/3DGrid/utils';

export interface IViewportBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ?: number;
  step: number;
  zoom: number;
  scale?: number;
}

export function isValidBuffer(arr: Float32Array | null | undefined): boolean {
  if (!arr || arr.length === 0) return false;
  for (let i = 0; i < Math.min(arr.length, 100); i++) {
    if (!isFinite(arr[i])) return false;
  }
  return true;
}

export function calculate2DBounds(bounds: IViewportBounds) {
  const paddingX = (bounds.maxX - bounds.minX) * 0.4;
  const paddingY = (bounds.maxY - bounds.minY) * 0.4;

  return {
    ...bounds,
    minX: bounds.minX - paddingX,
    maxX: bounds.maxX + paddingX,
    minY: bounds.minY - paddingY,
    maxY: bounds.maxY + paddingY,
    initialSize: Math.max(
      bounds.maxX - bounds.minX + paddingX * 2,
      bounds.maxY - bounds.minY + paddingY * 2,
    ),
  };
}

export function calculate3DBounds(bounds: IViewportBounds) {
  const viewSize = Math.max(bounds.maxX - bounds.minX, bounds.maxY - bounds.minY);
  const renderSize = viewSize * 1.2;

  // BaseDepth + log2(WorldSize / ViewSize)
  const dynamicDepth = Math.floor(6 + Math.log2(BOX_WORLD_SIZE / Math.max(viewSize, 0.001)));
  const finalDepth = Math.min(10, Math.max(4, dynamicDepth));

  const centerX = (bounds.maxX + bounds.minX) / 2;
  const centerY = (bounds.maxY + bounds.minY) / 2;
  const centerZ = ((bounds.maxZ ?? -bounds.minZ) + bounds.minZ) / 2;

  return {
    minX: centerX - renderSize / 2,
    minY: centerY - renderSize / 2,
    minZ: centerZ - renderSize / 2,
    initialSize: renderSize,
    step: bounds.step,
    targetDepth: finalDepth,
  };
}
