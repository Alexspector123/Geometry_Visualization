import { IHitContext, IHitResult, IHitStrategy, IProjection } from '@/interface/HitTest';
import { IPoint } from '@/interface/elements/Point';

interface IIndexedPoint extends IPoint {
  label: string;
}

export class Point2DHitStrategy implements IHitStrategy {
  priority = 1;
  readonly supportedTypes = ['POINT'];
  readonly dimension = '2D' as const;

  private points = new Map<string, IIndexedPoint>();

  updateIndex(id: string, element: any) {
    const point = element.params as IPoint;
    if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) {
      this.points.delete(id);
      return;
    }
    this.points.set(id, { ...point, id, label: element.label });
  }

  removeFromIndex(id: string) {
    this.points.delete(id);
  }

  project(ownerId: string, x: number, y: number, _z: number): IProjection | null {
    const point = this.points.get(ownerId);
    return point ? { x: point.x, y: point.y } : null;
  }

  collectCandidate(ctx: IHitContext, out: IHitResult[]) {
    const { point: targetedPoint, threshold } = ctx;
    const thresholdSq = threshold * threshold;

    for (const point of this.points.values()) {
      const dx = targetedPoint.x - point.x;
      const dy = targetedPoint.y - point.y;
      const distanceSq = dx * dx + dy * dy;
      if (distanceSq >= thresholdSq) continue;

      out.push({
        type: 'POINT',
        id: point.id,
        priority: this.priority,
        distance: Math.sqrt(distanceSq),
        data: point,
        label: point.label,
      });
    }
  }
}
