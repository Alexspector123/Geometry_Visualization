import type { CanvasDto } from '@/lib/api';

export type CanvaDimension = '2d' | '3d';
export type CanvaKind = CanvaDimension | 'geometry';
export type CanvaFilter = 'all' | CanvaDimension;
export type CanvaSort = 'recent' | 'alphabetical';
export type CanvaVisibility = 'PRIVATE' | 'PUBLIC';

export function isPublicCanva(canvas: Pick<CanvasDto, 'visibility'>): boolean {
  return canvas.visibility === 'PUBLIC';
}

export function canvaKind(canvas: Pick<CanvasDto, 'dimension' | 'state'>): CanvaKind {
  if (canvas.dimension === '3d') return '3d';
  const elements = canvas.state;
  if (Array.isArray(elements) && elements.length > 0) {
    const hasGraph = elements.some((el) => (el as { type?: string } | null)?.type === 'GRAPH');
    if (!hasGraph) return 'geometry';
  }
  return '2d';
}
