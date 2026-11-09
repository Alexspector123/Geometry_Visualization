import { BOX_WORLD_SIZE } from '@/components/common/grid/3DGrid/Grid3D.utils';

export interface IViewportBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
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

export function calculate3DBounds(bounds: IViewportBounds) {
  const viewSize = Math.max(bounds.maxX - bounds.minX, bounds.maxY - bounds.minY);
  const renderSize = viewSize * 1.2;

  // BaseDepth + log2(WorldSize / ViewSize)
  const dynamicDepth = Math.floor(6 + Math.log2(BOX_WORLD_SIZE / Math.max(viewSize, 0.001)));
  const finalDepth = Math.min(10, Math.max(4, dynamicDepth));

  const centerX = (bounds.maxX + bounds.minX) / 2;
  const centerY = (bounds.maxY + bounds.minY) / 2;

  return {
    minX: centerX - renderSize / 2,
    minY: centerY - renderSize / 2,
    minZ: -renderSize / 2,
    initialSize: renderSize,
    step: bounds.step,
    targetDepth: finalDepth,
  };
}
