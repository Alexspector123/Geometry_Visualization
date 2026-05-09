import * as THREE from 'three';
import { CirclePreview } from './CirclePreview';
import { LinePreview } from './LinePreview';
import { ParallelPreview } from './ParallelPreview';
import { PerpendicularPreview } from './PerpendicularPreview';
import { RayPreview } from './RayPreview';
import { SegmentPreview } from './SegmentPreview';
import { VectorPreview } from './VectorPreview';

export interface IPreviewProps {
  points: { x: number; y: number; z?: number }[];
  currentPoint: { x: number; y: number; z?: number } | null;
  viewportRef: React.RefObject<any>;
}

export const PREVIEW_MAP: Record<string, React.FC<any>> = {
  line: LinePreview,
  segment: SegmentPreview,
  ray: RayPreview,
  vector: VectorPreview,
  circle: CirclePreview,
  parallelLine: ParallelPreview,
  perpendicularLine: PerpendicularPreview,
};

export const getInfiniteLinePoints = (p1: THREE.Vector3, p2: THREE.Vector3, viewport: any) => {
  if (!viewport?.current) return [p1, p2];
  const { minX, maxX, minY, maxY } = viewport.current;
  const a = p1.y - p2.y;
  const b = p2.x - p1.x;
  const c = -a * p1.x - b * p1.y;
  const pts: THREE.Vector3[] = [];

  if (Math.abs(b) > 0.0001) {
    const py1 = (-c - a * minX) / b;
    if (py1 >= minY && py1 <= maxY) pts.push(new THREE.Vector3(minX, py1, 0));
    const py2 = (-c - a * maxX) / b;
    if (py2 >= minY && py2 <= maxY) pts.push(new THREE.Vector3(maxX, py2, 0));
  }

  if (Math.abs(a) > 0.0001) {
    const px1 = (-c - b * minY) / a;
    if (px1 >= minX && px1 <= maxX) pts.push(new THREE.Vector3(px1, minY, 0));
    const px2 = (-c - b * maxY) / a;
    if (px2 >= minX && px2 <= maxX) pts.push(new THREE.Vector3(px2, maxY, 0));
  }

  return pts.length >= 2 ? [pts[0], pts[1]] : [p1, p2];
};
