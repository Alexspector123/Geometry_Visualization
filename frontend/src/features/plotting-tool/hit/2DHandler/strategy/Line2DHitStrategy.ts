import { closestPointOnSegment } from '@/features/plotting-tool/hit/2DHandler/strategy/util';
import { IHitContext, IHitResult, IHitStrategy, IProjection } from '@/interface/HitTest';

interface IFoot extends IProjection {
  distance: number;
}

export class Line2DHitStrategy implements IHitStrategy {
  priority = 10;
  readonly supportedTypes = ['LINE', 'SEGMENT', 'RAY', 'VECTOR'];
  readonly dimension = '2D' as const;
  private lines = new Map<string, any>();

  updateIndex(id: string, data: any) {
    this.lines.set(id, data);
  }

  removeFromIndex(id: string) {
    this.lines.delete(id);
  }

  collectCandidate(ctx: IHitContext, out: IHitResult[]) {
    const { point, threshold } = ctx;

    for (const [id, el] of this.lines.entries()) {
      const foot = this.footOf(el.params, point.x, point.y);
      if (!foot || foot.distance >= threshold) continue;

      out.push({
        type: el.type,
        id,
        priority: this.priority,
        distance: foot.distance,
        data: { x: foot.x, y: foot.y, z: 0 },
        label: el.label,
      });
    }
  }

  project(ownerId: string, x: number, y: number): IProjection | null {
    return this.footOf(this.lines.get(ownerId)?.params, x, y);
  }

  // Update to intersect
  private footOf(params: any, px: number, py: number): IFoot | null {
    if (!params) return null;

    if (params.isInfinite && params.a !== undefined && params.b !== undefined) {
      const { a, b, c } = params;

      const normSq = a * a + b * b;
      if (normSq === 0) return null;

      return {
        x: (b * (b * px - a * py) - a * c) / normSq,
        y: (a * (a * py - b * px) - b * c) / normSq,
        // |ax + by + c| / sqrt(a^2 + b^2)
        distance: Math.abs(a * px + b * py + c) / Math.sqrt(normSq),
      };
    }

    if (params.p1 && params.p2) {
      const { p1, p2 } = params;
      const closest = closestPointOnSegment(px, py, p1.x, p1.y, p2.x, p2.y);

      return { x: closest.x, y: closest.y, distance: Math.sqrt(closest.distanceSq) };
    }

    return null;
  }
}
