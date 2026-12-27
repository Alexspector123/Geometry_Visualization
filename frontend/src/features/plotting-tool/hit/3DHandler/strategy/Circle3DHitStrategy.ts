import { isUnderCursor } from '@/features/plotting-tool/hit/3DHandler/strategy/util';
import { IHitContext, IHitResult, IHitStrategy, IProjection } from '@/interface/HitTest';
import { logicalToWorld, worldToLogical } from '@/util/viewportSpace';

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
    const { point, renderer, screenPoint, viewport } = ctx;
    if (!renderer || !screenPoint) return;

    // The pointer lands on the picking plane in world space while the index is logical
    const probe = worldToLogical(point, viewport);

    for (const [id, el] of this.circles.entries()) {
      const rim = this.rimOf(el.params, probe.x, probe.y, probe.z);
      if (!rim || !isUnderCursor(logicalToWorld(rim, viewport), screenPoint, renderer)) continue;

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

  // Closest point on the circle's rim, found along the in-plane ray from the centre
  private rimOf(params: any, px: number, py: number, pz: number): IOnRim | null {
    const { center, radius, normalAxis = 2 } = params ?? {};
    if (!center || radius === undefined) return null;

    const projectedDirection = [px - center.x, py - center.y, pz - center.z];
    projectedDirection[normalAxis] = 0;
    const distToCenter = Math.hypot(
      projectedDirection[0],
      projectedDirection[1],
      projectedDirection[2],
    );

    const closestRimPoint = [center.x, center.y, center.z];
    if (distToCenter === 0) {
      // Query projects exactly onto the center — pick a stable in-plane direction
      closestRimPoint[(normalAxis + 1) % 3] += radius;
    } else {
      const scale = radius / distToCenter;
      for (let i = 0; i < 3; i++) closestRimPoint[i] += projectedDirection[i] * scale;
    }

    const distanceToRim = Math.hypot(
      px - closestRimPoint[0],
      py - closestRimPoint[1],
      pz - closestRimPoint[2],
    );
    return {
      x: closestRimPoint[0],
      y: closestRimPoint[1],
      z: closestRimPoint[2],
      distance: distanceToRim,
    };
  }
}
