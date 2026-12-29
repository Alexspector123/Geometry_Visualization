import { BaseTool, InteractionContext, PreviewElement } from '@/interface/Tool';
import { getSmartPoint, setCursor } from '@/util';
import { addPoint } from '../addPoint';
import { segmentPreview } from '../preview/previewHelpers';

export class SegmentTool extends BaseTool {
  id = 'segment';
  label = 'Segment';
  private selectedPoints: { id: string; label: string }[] = [];

  hint() {
    return this.selectedPoints.length === 0 ? 'Click the start point' : 'Click the end point';
  }

  onPointerDown(ctx: InteractionContext) {
    const { actions } = ctx;

    const anchor = this.anchorOf(ctx, this.selectedPoints[0]);
    const { currentPointId, currentPointLabel } = addPoint(ctx, anchor);

    if (this.selectedPoints.find((p) => p.id === currentPointId)) return;

    this.selectedPoints.push({ id: currentPointId, label: currentPointLabel });

    if (this.selectedPoints.length === 1) return;

    const [p1, p2] = this.selectedPoints;

    actions.addElement({
      id: crypto.randomUUID(),
      label: actions.getNextAvailableLabel('LINE'),
      definition: `Segment(${p1.label}, ${p2.label})`,
      type: 'LINE',
      color: '',
      colorRole: 'construction',
      isVisible: true,
      parents: [p1.id, p2.id],
      children: [],
      params: undefined,
    });

    this.selectedPoints = [];
  }

  onPointerMove(ctx: InteractionContext): void {
    setCursor(ctx.hit ? 'pointer' : 'default');
  }

  onDeactivate() {
    this.selectedPoints = [];
  }

  getPreview(ctx: InteractionContext): PreviewElement {
    const anchor = this.anchorOf(ctx, this.selectedPoints[0]);
    const { pos } = getSmartPoint(ctx, anchor);
    return segmentPreview(this.selectedPoints, ctx.data.elements, pos);
  }
}
