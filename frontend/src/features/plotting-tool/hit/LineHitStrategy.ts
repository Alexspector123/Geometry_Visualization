import { IHitContext, IHitResult, IHitStrategy } from '@/interface/HitTest';

export class LineHitStrategy implements IHitStrategy {
  priority = 10;
  readonly supportedTypes = ['LINE', 'SEGMENT', 'RAY', 'VECTOR'];
  private lines = new Map<string, any>();

  updateIndex(id: string, data: any) {
    this.lines.set(id, data);
  }

  removeFromIndex(id: string) {
    this.lines.delete(id);
  }

  hit(ctx: IHitContext): IHitResult | null {
    const { point, threshold } = ctx;

    for (const [id, el] of this.lines.entries()) {
      const params = el.params;
      if (!params) continue;

      let dist = Infinity;
      let snapPoint = { x: 0, y: 0 };

      if (params.isInfinite && params.a !== undefined && params.b !== undefined) {
        const { a, b, c } = params;

        // |ax + by + c| / sqrt(a^2 + b^2)
        const denominator = Math.sqrt(a * a + b * b);
        if (denominator === 0) continue;

        dist = Math.abs(a * point.x + b * point.y + c) / denominator;

        const d2 = a * a + b * b;
        snapPoint.x = (b * (b * point.x - a * point.y) - a * c) / d2;
        snapPoint.y = (a * (a * point.y - b * point.x) - b * c) / d2;
      } else if (params.p1 && params.p2) {
        dist = this.distToSegment(point, params.p1, params.p2);
        snapPoint = this.getClosestPointOnSegment(point, params.p1, params.p2);
      }
      if (dist < threshold) {
        return {
          type: el.type,
          id,
          priority: this.priority,
          data: snapPoint,
          label: el.label,
        };
      }
    }
    return null;
  }

  private distToSegment(p: any, a: any, b: any) {
    if (!a || !b) return Infinity;

    const l2 = Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2);
    if (l2 === 0) return Math.hypot(p.x - a.x, p.y - a.y);

    let t = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l2;
    t = Math.max(0, Math.min(1, t));

    return Math.hypot(p.x - (a.x + t * (b.x - a.x)), p.y - (a.y + t * (b.y - a.y)));
  }

  private getClosestPointOnSegment(p: any, a: any, b: any) {
    const l2 = Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2);
    if (l2 === 0) return { x: a.x, y: a.y };
    let t = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
  }
}
