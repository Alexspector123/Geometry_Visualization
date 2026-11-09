import { THRESHOLD } from '@/constants/Threshold';
import { BaseTool, InteractionContext } from '@/interface/Tool';
import { addPoint } from '../addPoint';
import { hitManager } from '../hit/HitTestManager';

export class PolygonTool extends BaseTool {
  id = 'polygon';
  label = 'Polygon';
  private points: { id: string; label: string }[] = [];
  private segments: { id: string; label: string }[] = [];

  onPointerDown(ctx: InteractionContext) {
    const { actions, data, point } = ctx;
    const { zoom, elements, quadtrees } = data;

    const hit = hitManager.hit({
      point: point,
      threshold: THRESHOLD / (zoom || 40),
      quadtrees: quadtrees,
      zoom: zoom || 40,
      elements: elements,
    });
    if (this.points.length >= 3 && hit?.type === 'POINT' && hit.id === this.points[0].id) {
      this.finishPolygon(actions);
      return;
    }

    const addedPoint = addPoint(hit, ctx);
    const { currentPointId, currentPointLabel } = addedPoint;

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
