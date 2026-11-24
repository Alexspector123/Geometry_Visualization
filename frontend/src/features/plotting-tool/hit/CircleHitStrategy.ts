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

    let distance = threshold;
    let hit: { id: string; el: any; x: number; y: number } | null = null;

    for (const [id, el] of this.circles.entries()) {
      const { center, radius } = el.params ?? {};
      if (!center || radius === undefined) continue;

      const dx = point.x - center.x;
      const dy = point.y - center.y;
      const distToCenter = Math.hypot(dx, dy);
      const calculatedDistance = Math.abs(distToCenter - radius);
      if (calculatedDistance >= distance) continue;

      // Snap onto the rim along the centre ray
      const scale = distToCenter > 0 ? radius / distToCenter : 0;
      distance = calculatedDistance;
      hit = {
        id,
        el,
        x: distToCenter > 0 ? center.x + dx * scale : center.x + radius,
        y: distToCenter > 0 ? center.y + dy * scale : center.y,
      };
    }

    if (!hit) return null;

    return {
      type: 'CIRCLE',
      id: hit.id,
      label: hit.el.label,
      priority: this.priority,
      data: { x: hit.x, y: hit.y, z: 0 },
    };
  }
}
