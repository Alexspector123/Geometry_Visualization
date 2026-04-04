import { IHitContext, IHitResult, IHitStrategy } from '@/interface/HitTest';

export class CircleHitStrategy implements IHitStrategy {
  priority = 10;
  readonly supportedTypes = ['CIRCLE'];
  private circles = new Map<string, any>();

  updateIndex(id: string, data: any) {
    this.circles.set(id, data);
  }

  removeFromIndex(id: string) {
    this.circles.delete(id);
  }

  hit(ctx: IHitContext): IHitResult | null {
    const { point, threshold } = ctx;

    for (const [id, el] of this.circles.entries()) {
      const { center, radius } = el.params;
      if (!center || radius === undefined) continue;

      const distToCenter = Math.hypot(point.x - center.x, point.y - center.y);
      const diff = Math.abs(distToCenter - radius);
      if (diff < threshold) {
        return {
          type: 'CIRCLE',
          id,
          label: el.label,
          priority: this.priority,
          data: el.params,
        };
      }
    }
    return null;
  }
}
