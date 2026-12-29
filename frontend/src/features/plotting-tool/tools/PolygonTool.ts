import { BaseTool, InteractionContext, PreviewElement } from '@/interface/Tool';
import { getSmartPoint, setCursor } from '@/util';
import { addPoint } from '../addPoint';
import { polylinePreview } from '../preview/previewHelpers';

export class PolygonTool extends BaseTool {
  id = 'polygon';
  label = 'Polygon';
  private points: { id: string; label: string }[] = [];
  private segments: { id: string; label: string }[] = [];

  hint() {
    if (this.points.length === 0) return 'Click the first corner';
    if (this.points.length < 3) return 'Click the next corner';
    return 'Click the next corner, or the first corner to close the shape';
  }

  onPointerDown(ctx: InteractionContext) {
    const { actions, hit } = ctx;

    // Clicking the first vertex again closes the ring
    if (this.points.length >= 3 && hit?.type === 'POINT' && hit.id === this.points[0].id) {
      this.finishPolygon(actions);
      return;
    }

    const prevVertex = this.points[this.points.length - 1];
    const anchor = this.anchorOf(ctx, prevVertex);
    const { currentPointId, currentPointLabel } = addPoint(ctx, anchor);

    if (this.points.length > 0 && currentPointId === this.points[this.points.length - 1].id) return;

    if (prevVertex) {
      this.addSegment(actions, prevVertex, { id: currentPointId, label: currentPointLabel });
    }
    this.points.push({ id: currentPointId, label: currentPointLabel });
  }

  onPointerMove(ctx: InteractionContext) {
    setCursor(ctx.hit ? 'pointer' : 'default');
  }

  onDeactivate() {
    this.points = [];
    this.segments = [];
  }

  getPreview(ctx: InteractionContext): PreviewElement {
    const last = this.points[this.points.length - 1];
    const anchor = this.anchorOf(ctx, last);
    const { pos } = getSmartPoint(ctx, anchor);
    return polylinePreview(this.points, ctx.data.elements, pos);
  }

  private addSegment(
    actions: InteractionContext['actions'],
    from: { id: string; label: string },
    to: { id: string; label: string },
  ) {
    const id = crypto.randomUUID();
    const label = actions.getNextAvailableLabel('LINE');

    actions.addElement({
      id,
      label,
      definition: `Segment(${from.label}, ${to.label})`,
      type: 'LINE',
      color: '',
      colorRole: 'construction',
      isVisible: true,
      parents: [from.id, to.id],
      children: [],
      params: undefined,
    });

    this.segments.push({ id, label });
  }

  private finishPolygon(actions: InteractionContext['actions']) {
    const first = this.points[0];
    const last = this.points[this.points.length - 1];

    this.addSegment(actions, last, first);

    actions.addElement({
      id: crypto.randomUUID(),
      label: actions.getNextAvailableLabel('OTHER'),
      definition: `Polygon(${this.segments.map((s) => s.label).join(', ')})`,
      type: 'OTHER',
      color: 'rgba(0, 216, 255, 0.3)',
      isVisible: true,
      parents: this.segments.map((s) => s.id),
      children: [],
      params: undefined,
    });

    this.points = [];
    this.segments = [];
  }
}
