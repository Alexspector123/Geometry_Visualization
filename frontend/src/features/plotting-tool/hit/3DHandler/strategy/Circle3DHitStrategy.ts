import { isUnderCursor } from '@/features/plotting-tool/hit/3DHandler/strategy/util';
import { IHitContext, IHitResult, IHitStrategy, IProjection } from '@/interface/HitTest';

interface IOnRim extends IProjection {
  distance: number;
}

export class Circle3DHitStrategy implements IHitStrategy {
  priority = 10;
  readonly supportedTypes = ['CIRCLE'];
  readonly dimension = '3D' as const;
  private circles = new Map<string, any>();

  updateIndex(id: string, data: any) {
    this.circles.set(id, data);
  }

  removeFromIndex(id: string) {
    this.circles.delete(id);
  }

  collectCandidate(ctx: IHitContext, out: IHitResult[]) {
    const { point, renderer, screenPoint } = ctx;
    if (!renderer || !screenPoint) return;

    for (const [id, el] of this.circles.entries()) {
      const rim = this.rimOf(el.params, point.x, point.y, point.z);
      if (!rim || !isUnderCursor(rim, screenPoint, renderer)) continue;

      out.push({
        type: 'CIRCLE',
        id,
        priority: this.priority,
        distance: rim.distance,
        data: { x: rim.x, y: rim.y, z: rim.z },
        label: el.label,
      });
    }
  }

  project(ownerId: string, x: number, y: number, z: number = 0): IProjection | null {
    return this.rimOf(this.circles.get(ownerId)?.params, x, y, z);
  }

  /// Closest rim point, found along the ray from the centre
  private rimOf(params: any, px: number, py: number, pz: number): IOnRim | null {
    const { center, radius } = params ?? {};
    if (!center || radius === undefined) return null;

    const dx = px - center.x;
    const dy = py - center.y;
    const dz = pz - center.z;
    const distToCenter = Math.hypot(dx, dy, dz);

    // Pick a stable point on the rim
    if (distToCenter === 0) {
      return { x: center.x + radius, y: center.y, z: center.z, distance: radius };
    }

    const scale = radius / distToCenter;
    return {
      x: center.x + dx * scale,
      y: center.y + dy * scale,
      z: center.z + dz * scale,
      distance: Math.abs(distToCenter - radius),
    };
  }
}
