import { IViewportData } from '@/components/common';
import { IGeoElement } from '@/interface';
import { PreviewElement, Vec3 } from '@/interface/Tool';
import { clipLineToViewport, lineImplicitFromPoints } from '@/util/geometry';

const toVec3 = (p: { x: number; y: number; z?: number }): Vec3 => ({ x: p.x, y: p.y, z: p.z ?? 0 });

export const segmentPreview = (
  committed: { id: string }[],
  elements: Map<string, IGeoElement>,
  cursor: Vec3,
): PreviewElement => {
  if (committed.length === 0) return { type: 'point', point: cursor };

  const first = elements.get(committed[0].id)?.params;
  if (!first) return { type: 'point', point: cursor };

  return { type: 'line', points: [toVec3(first), cursor] };
};

export const rayPreview = (
  committed: { id: string }[],
  elements: Map<string, IGeoElement>,
  cursor: Vec3,
): PreviewElement => {
  if (committed.length === 0) return { type: 'point', point: cursor };

  const first = elements.get(committed[0].id)?.params;
  if (!first) return { type: 'point', point: cursor };

  const anchor = toVec3(first);
  const dx = cursor.x - anchor.x;
  const dy = cursor.y - anchor.y;
  const len = Math.hypot(dx, dy);

  if (len < 1e-9) return { type: 'point', point: cursor };

  const farPoint: Vec3 = {
    x: anchor.x + (dx / len) * 1000,
    y: anchor.y + (dy / len) * 1000,
    z: 0,
  };

  return { type: 'line', points: [anchor, farPoint], subType: 'RAY' };
};

export const linePreview = (
  committed: { id: string }[],
  elements: Map<string, IGeoElement>,
  cursor: Vec3,
  viewport?: IViewportData | null,
): PreviewElement => {
  if (committed.length === 0) return { type: 'point', point: cursor };

  const first = elements.get(committed[0].id)?.params;
  if (!first) return { type: 'point', point: cursor };

  const anchor = toVec3(first);
  const { a, b, c } = lineImplicitFromPoints(anchor, cursor);
  const clipped = clipLineToViewport(a, b, c, viewport);

  if (!clipped) return { type: 'point', point: cursor };

  return {
    type: 'line',
    points: [toVec3(clipped[0]), toVec3(clipped[1])],
  };
};

export const vectorPreview = (
  committed: { id: string }[],
  elements: Map<string, IGeoElement>,
  cursor: Vec3,
): PreviewElement => {
  if (committed.length === 0) return { type: 'point', point: cursor };

  const first = elements.get(committed[0].id)?.params;
  if (!first) return { type: 'point', point: cursor };

  return {
    type: 'line',
    points: [toVec3(first), cursor],
    subType: 'VECTOR',
  };
};

/// Shared by multi-click tools (Polygon): committed vertices plus the cursor as a rubber band
export const polylinePreview = (
  committed: { id: string }[],
  elements: Map<string, IGeoElement>,
  cursor: Vec3,
): PreviewElement => {
  const points = committed
    .map((p) => elements.get(p.id)?.params)
    .filter((p): p is { x: number; y: number; z?: number } => !!p)
    .map(toVec3);

  if (points.length === 0) return { type: 'point', point: cursor };

  return { type: 'polyline', points: [...points, cursor] };
};
