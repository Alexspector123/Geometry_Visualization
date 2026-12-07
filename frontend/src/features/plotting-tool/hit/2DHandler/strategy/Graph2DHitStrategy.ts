
import { FLOATS_PER_SEGMENT } from '@/constants';
import { mainThreadEvaluators } from '@/core/solvers/mainThreadEngine';
import { closestPointOnSegment } from '@/features/plotting-tool/hit/2DHandler/strategy/util';
import { ISegmentBuffer, segmentCount } from '@/interface/GraphGeometry';
import { IHitContext, IHitResult, IHitStrategy, IProjection } from '@/interface/HitTest';

interface INearest extends IProjection {
  distanceSq: number;
}

export class Graph2DHitStrategy implements IHitStrategy {
  priority = 5;
  readonly supportedTypes = ['GRAPH'];
  readonly dimension = '2D' as const;

  private segmentsById = new Map<string, ISegmentBuffer>();

  public getIndex(equationId: string) {
    return this.segmentsById.get(equationId);
  }

  updateIndex(equationId: string, data: any) {
    const segments: ISegmentBuffer | undefined = data?.segments;

    if (!segments || segments.length === 0) {
      this.segmentsById.delete(equationId);
      return;
    }
    this.segmentsById.set(equationId, segments);
  }

  removeFromIndex(id: string) {
    this.segmentsById.delete(id);
  }

  collectCandidate(ctx: IHitContext, out: IHitResult[]) {
    const { point, threshold, elements } = ctx;

    // One candidate per curve: the nearest point of its polyline
    for (const [id, segments] of this.segmentsById) {
      const nearest = this.nearestOnPolyline(segments, point.x, point.y, threshold * threshold);
      if (!nearest) continue;

      out.push({
        type: 'GRAPH',
        id,
        priority: this.priority,
        distance: Math.sqrt(nearest.distanceSq),
        data: { x: nearest.x, y: nearest.y, z: 0 },
        label: elements.get(id)?.label || '',
      });
    }
  }

  project(ownerId: string, x: number, y: number): IProjection | null {
    const segments = this.segmentsById.get(ownerId);
    if (!segments) return null;

    return this.nearestOnPolyline(segments, x, y, Infinity);
  }

  refine(
    ownerId: string,
    x: number,
    y: number,
    _z: number | null,
    radius: number,
  ): IProjection | null {
    const evaluator = mainThreadEvaluators.peek(ownerId);
    if (!evaluator) return null;

    const [rx, ry] = evaluator.refine_near(x, y, undefined, radius);
    return { x: rx, y: ry };
  }

  private nearestOnPolyline(
    segments: ISegmentBuffer,
    px: number,
    py: number,
    maxDistanceSq: number,
  ): INearest | null {
    const count = segmentCount(segments);

    let finalDistanceSq = maxDistanceSq;
    let x = 0;
    let y = 0;
    let found = false;

    for (let i = 0; i < count; i++) {
      const offset = i * FLOATS_PER_SEGMENT;
      const closest = closestPointOnSegment(
        px,
        py,
        segments[offset],
        segments[offset + 1],
        segments[offset + 2],
        segments[offset + 3],
      );

      if (closest.distanceSq >= finalDistanceSq) continue;

      finalDistanceSq = closest.distanceSq;
      x = closest.x;
      y = closest.y;
      found = true;
    }

    return found ? { x, y, distanceSq: finalDistanceSq } : null;
  }
}
