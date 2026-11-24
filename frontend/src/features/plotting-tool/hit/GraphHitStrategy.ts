import { FLOATS_PER_SEGMENT } from '@/constants';
import { ISegmentBuffer, segmentCount } from '@/interface/GraphGeometry';
import { IHitContext, IHitResult, IHitStrategy } from '@/interface/HitTest';
import { closestPointOnSegment } from '@/util/geometry';

export class GraphHitStrategy implements IHitStrategy {
  priority = 5;
  readonly supportedTypes = ['GRAPH'];

  private segmentsById = new Map<string, ISegmentBuffer>();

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

  hit(ctx: IHitContext): IHitResult | null {
    const { point, threshold, elements } = ctx;

    let distanceSq = threshold * threshold;
    let x = 0;
    let y = 0;
    let segmentHitId = '';

    for (const [id, segments] of this.segmentsById) {
      const count = segmentCount(segments);

      for (let i = 0; i < count; i++) {
        const o = i * FLOATS_PER_SEGMENT;
        const closest = closestPointOnSegment(
          point.x,
          point.y,
          segments[o],
          segments[o + 1],
          segments[o + 2],
          segments[o + 3],
        );

        if (closest.distanceSq < distanceSq) {
          distanceSq = closest.distanceSq;
          x = closest.x;
          y = closest.y;
          segmentHitId = id;
        }
      }
    }

    if (!segmentHitId) return null;

    return {
      type: 'GRAPH',
      id: segmentHitId,
      priority: this.priority,
      data: { x, y, z: 0 },
      label: elements.get(segmentHitId)?.label || '',
    };
  }
}
