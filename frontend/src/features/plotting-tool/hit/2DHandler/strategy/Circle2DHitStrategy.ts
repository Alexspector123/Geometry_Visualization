import { IHitContext, IHitResult, IHitStrategy, IProjection } from '@/interface/HitTest';

interface IOnRim extends IProjection {
  distance: number;
}

export class Circle2DHitStrategy implements IHitStrategy {
  priority = 10;
  readonly supportedTypes = ['CIRCLE'];
  readonly dimension = '2D' as const;
  private circles = new Map<string, any>();

  updateIndex(id: string, data: any) {
    this.circles.set(id, data);
  }

  removeFromIndex(id: string) {
    this.circles.delete(id);
  }

  collectCandidate(ctx: IHitContext, out: IHitResult[]) {
    const { point, threshold } = ctx;

    for (const [id, el] of this.circles.entries()) {
      const rim = this.rimOf(el.params, point.x, point.y);
      if (!rim || rim.distance >= threshold) continue;

      out.push({
        type: 'CIRCLE',
        id,
        priority: this.priority,
        distance: rim.distance,
        data: { x: rim.x, y: rim.y, z: 0 },
        label: el.label,
      });
    }
  }

  project(ownerId: string, x: number, y: number): IProjection | null {
    return this.rimOf(this.circles.get(ownerId)?.params, x, y);
  }

  /// Closest rim point, found along the ray from the centre
  private rimOf(params: any, px: number, py: number): IOnRim | null {
    const { center, radius } = params ?? {};
    if (!center || radius === undefined) return null;

    const dx = px - center.x;
    const dy = py - center.y;
    const distToCenter = Math.hypot(dx, dy);

    // Pick a stable point on the rim
    if (distToCenter === 0) {
      return { x: center.x + radius, y: center.y, distance: radius };
    }

    const scale = radius / distToCenter;
    return {
      x: center.x + dx * scale,
      y: center.y + dy * scale,
      distance: Math.abs(distToCenter - radius),
    };
  }
}
