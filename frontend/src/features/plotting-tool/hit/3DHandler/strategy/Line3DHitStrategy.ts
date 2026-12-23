import { closestPointOnSegment } from '@/features/plotting-tool/hit/3DHandler/strategy/util';
import { IHitContext, IHitResult, IHitStrategy, IProjection } from '@/interface/HitTest';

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
    const { point, threshold } = ctx;

    for (const [id, el] of this.lines.entries()) {
      const foot = this.footOf(el.params, point.x, point.y, point.z);
      if (!foot || foot.distance >= threshold) continue;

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
    return this.footOf(this.lines.get(ownerId)?.params, x, y, z);
  }

  // r = P + t * d
  private footOf(params: any, px: number, py: number, pz: number): IFoot | null {
    if (!params) return null;

    if (params.p1 && params.p2) {
      const { p1, p2 } = params;
      const closest = closestPointOnSegment(px, py, pz, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);

      return { x: closest.x, y: closest.y, z: closest.z, distance: Math.sqrt(closest.distanceSq) };
    }

    return null;
  }
}
