import {
  closestPointOnLine,
  INFINITE_LINE_BOUNDS,
  isUnderCursor,
  RAY_BOUNDS,
  SEGMENT_BOUNDS,
} from '@/features/plotting-tool/hit/3DHandler/strategy/util';
import { IHitContext, IHitResult, IHitStrategy, IProjection } from '@/interface/HitTest';
import { logicalToWorld, worldToLogical } from '@/util/viewportSpace';

interface IFoot extends IProjection {
  distance: number;
}

export class Line3DHitStrategy implements IHitStrategy {
  priority = 10;
  readonly supportedTypes = ['LINE', 'SEGMENT', 'RAY', 'VECTOR'];
  readonly dimension = '3D' as const;
  private lines = new Map<string, any>();

  updateIndex(id: string, data: any) {
    this.lines.set(id, data);
  }

  removeFromIndex(id: string) {
    this.lines.delete(id);
  }

  collectCandidate(ctx: IHitContext, out: IHitResult[]) {
    const { point, renderer, screenPoint, viewport } = ctx;
    if (!renderer || !screenPoint) return;

    // The pointer lands on the picking plane in world space while the index is logical
    const probe = worldToLogical(point, viewport);

    for (const [id, el] of this.lines.entries()) {
      const foot = this.footOf(el, probe.x, probe.y, probe.z);
      if (!foot || !isUnderCursor(logicalToWorld(foot, viewport), screenPoint, renderer)) continue;

      out.push({
        type: el.type,
        id,
        priority: this.priority,
        distance: foot.distance,
        data: { x: foot.x, y: foot.y, z: foot.z ?? 0 },
        label: el.label,
      });
    }
  }

  project(ownerId: string, x: number, y: number, z: number = 0): IProjection | null {
    return this.footOf(this.lines.get(ownerId), x, y, z);
  }

  // Foot of the perpendicular from (px, py, pz) onto the element, bounded to the part of the line the element actually covers
  private footOf(el: any, px: number, py: number, pz: number): IFoot | null {
    const params = el?.params;
    if (!params?.p1 || !params?.p2) return null;

    const { p1, p2 } = params;

    const subType = el.subType ?? params.subType;
    const bounds =
      subType === 'RAY' ? RAY_BOUNDS : params.isInfinite ? INFINITE_LINE_BOUNDS : SEGMENT_BOUNDS;

    const closest = closestPointOnLine(px, py, pz, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z, bounds);
    return { x: closest.x, y: closest.y, z: closest.z, distance: Math.sqrt(closest.distanceSq) };
  }
}
