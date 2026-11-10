import { BaseTool, InteractionContext } from '@/interface/Tool';
import { addPoint } from '../addPoint';

export class PolygonTool extends BaseTool {
  id = 'polygon';
  label = 'Polygon';
  private points: { id: string; label: string }[] = [];
  private segments: { id: string; label: string }[] = [];

  onPointerDown(ctx: InteractionContext) {
    const { actions, hit } = ctx;

    // Clicking the first vertex again closes the ring
    if (this.points.length >= 3 && hit?.type === 'POINT' && hit.id === this.points[0].id) {
      this.finishPolygon(actions);
      return;
    }

    const { currentPointId, currentPointLabel } = addPoint(ctx);

    if (this.points.length > 0 && currentPointId === this.points[this.points.length - 1].id) return;

    if (this.points.length > 0) {
      const prevPoint = this.points[this.points.length - 1];
      const newSegmentId = crypto.randomUUID();
      const newSegmentLabel = actions.getNextAvailableLabel('LINE');

      actions.addElement({
        id: newSegmentId,
        label: newSegmentLabel,
        definition: `Segment(${prevPoint.label}, ${currentPointLabel})`,
        type: 'LINE',
        color: '#0000ff',
        isVisible: true,
        parents: [prevPoint.id, currentPointId],
        children: [],
        params: undefined,
      });

      this.segments.push({ id: newSegmentId, label: newSegmentLabel });
    }
    this.points.push({ id: currentPointId, label: currentPointLabel });
  }

  onPointerMove(ctx: InteractionContext) {
    document.body.style.cursor = ctx.hit ? 'pointer' : 'default';
  }

  finishPolygon(actions: any) {
    const firstPoint = this.points[0];
    const lastPoint = this.points[this.points.length - 1];
    const lastSegmentId = crypto.randomUUID();
    const lastSegmentLabel = actions.getNextAvailableLabel('LINE');

    actions.addElement({
      id: lastSegmentId,
      label: lastSegmentLabel,
      definition: `Segment(${lastPoint.label}, ${firstPoint.label})`,
      type: 'LINE',
      color: '#0000ff',
      isVisible: true,
      parents: [lastPoint.id, firstPoint.id],
      children: [],
    });

    this.segments.push({ id: lastSegmentId, label: lastSegmentLabel });
    const polygonLabel = actions.getNextAvailableLabel('POLYGON');
    const segmentLabels = this.segments.map((segment) => segment.label).join(', ');

    actions.addElement({
      id: crypto.randomUUID(),
      label: polygonLabel,
      definition: `Polygon(${segmentLabels})`,
      type: 'POLYGON',
      color: 'rgba(0, 216, 255, 0.3)',
      isVisible: true,
      parents: this.segments.map((segment) => segment.id),
      children: [],
    });

    this.points = [];
    this.segments = [];
  }
}
