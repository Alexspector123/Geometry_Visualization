import { IHitContext, IHitResult, IHitStrategy } from '@/interface/HitTest';
import { IPoint } from '@/interface/Point';
import { SpatialHash } from '@/util/spatialHash';

export class PointHitStrategy implements IHitStrategy {
  priority = 1;
  readonly supportedTypes = ['POINT'];
  private grid = new SpatialHash<IPoint & { id: string; label: string }>(0.5);

  updateIndex(id: string, element: any) {
    const p = element.params as IPoint;
    const label = element.label;
    if (!p) return;
    this.grid.remove(id);
    this.grid.insert(p.x, p.y, { ...p, id, label });
  }

  removeFromIndex(id: string) {
    this.grid.remove(id);
  }

  hit(ctx: IHitContext): IHitResult | null {
    const { point, threshold } = ctx;
    const candidates = this.grid.query(point.x, point.y, threshold);

    for (const p of candidates) {
      const dist = Math.hypot(point.x - p.x, point.y - p.y);
      if (dist < threshold) {
        return { type: 'POINT', id: p.id, priority: this.priority, data: p, label: p.label };
      }
    }
    return null;
  }
}
