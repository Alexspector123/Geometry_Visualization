import { IHitContext, IHitResult, IHitStrategy, IProjection } from '@/interface/HitTest';
import { IPoint } from '@/interface/elements/Point';
import { picker3D } from '../Picker3D';

interface IIndexedPoint extends IPoint {
  label: string;
}

export class Point3DHitStrategy implements IHitStrategy {
  priority = 1;
  readonly supportedTypes = ['POINT'];
  readonly dimension = '3D' as const;

  private points = new Map<string, IIndexedPoint>();

  updateIndex(id: string, element: any) {
    const point = element.params as IPoint;
    if (
      !point ||
      !Number.isFinite(point.x) ||
      !Number.isFinite(point.y) ||
      !Number.isFinite(point.z)
    ) {
      this.points.delete(id);
      return;
    }
    this.points.set(id, { ...point, id, label: element.label });
  }

  removeFromIndex(id: string) {
    this.points.delete(id);
  }

  project(ownerId: string, x: number, y: number, z: number): IProjection | null {
    const point = this.points.get(ownerId);
    return point ? { x: point.x, y: point.y, z: point.z } : null;
  }

  collectCandidate(ctx: IHitContext, out: IHitResult[]) {
    const { renderer, ray, screenPoint } = ctx;
    if (!renderer || !ray || !screenPoint || picker3D.meshCount === 0) return;

    const hit = picker3D.pickPoint(renderer.gl, renderer.camera, screenPoint.x, screenPoint.y, ray);
    if (!hit || !this.points.has(hit.ownerId)) return;

    // Snapping the point to its coordinates and the index holds in logical space
    const snapped = this.points.get(hit.ownerId)!;

    out.push({
      type: 'POINT',
      id: hit.ownerId,
      priority: this.priority,
      distance: ray.origin.distanceTo(hit.point),
      data: { x: snapped.x, y: snapped.y, z: snapped.z },
      label: snapped.label ?? '',
    });
  }
}
