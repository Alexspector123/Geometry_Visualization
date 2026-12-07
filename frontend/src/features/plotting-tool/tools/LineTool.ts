import { BaseTool, InteractionContext, PreviewElement } from '@/interface/Tool';
import { getSmartPoint, setCursor } from '@/util';
import { addPoint } from '../addPoint';
import { linePreview } from '../preview/previewHelpers';

export class LineTool extends BaseTool {
  id = 'line';
  label = 'Line';
  private selectedPoints: { id: string; label: string }[] = [];

  hint() {
    return this.selectedPoints.length === 0 ? 'Click the start point' : 'Click the end point';
  }

  onPointerDown(ctx: InteractionContext) {
    const { actions } = ctx;

    const { currentPointId, currentPointLabel } = addPoint(ctx);

    if (this.selectedPoints.find((p) => p.id === currentPointId)) return;

    this.selectedPoints.push({ id: currentPointId, label: currentPointLabel });

    if (this.selectedPoints.length === 1) return;

    const [p1, p2] = this.selectedPoints;

    actions.addElement({
      id: crypto.randomUUID(),
      label: actions.getNextAvailableLabel('LINE'),
      definition: `Line(${p1.label}, ${p2.label})`,
      type: 'LINE',
      color: '#0000ff',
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
    const { pos } = getSmartPoint(ctx);
    return linePreview(this.selectedPoints, ctx.data.elements, pos, ctx.data.viewport);
  }
}
