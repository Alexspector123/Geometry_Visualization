import { BaseTool, InteractionContext, PreviewElement } from '@/interface/Tool';
import { getSmartPoint, setCursor } from '@/util';
import { addPoint } from '../addPoint';

export class CircleTool extends BaseTool {
  id = 'circle';
  label = 'Circle';
  private selectedPoints: { id: string; label: string }[] = [];

  hint() {
    return this.selectedPoints.length === 0 ? 'Click the centre' : 'Click a point on the circle';
  }

  onPointerDown(ctx: InteractionContext) {
    const { actions } = ctx;

    const { currentPointId, currentPointLabel } = addPoint(ctx);

    // Centre and rim point must differ, otherwise the radius is zero
    if (this.selectedPoints.length > 0 && this.selectedPoints[0].id === currentPointId) return;

    this.selectedPoints.push({ id: currentPointId, label: currentPointLabel });

    if (this.selectedPoints.length === 1) return;

    const [center, rim] = this.selectedPoints;

    actions.addElement({
      id: crypto.randomUUID(),
      label: actions.getNextAvailableLabel('CIRCLE'),
      definition: `Circle(${center.label}, ${rim.label})`,
      type: 'CIRCLE',
      color: '#0000ff',
      isVisible: true,
      parents: [center.id, rim.id],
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

    if (this.selectedPoints.length === 0) return { type: 'point', point: pos };

    const center = ctx.data.elements.get(this.selectedPoints[0].id)?.params;
    if (!center) return { type: 'point', point: pos };

    const radius = Math.hypot(pos.x - center.x, pos.y - center.y);
    return { type: 'circle', center: { x: center.x, y: center.y, z: center.z ?? 0 }, radius };
  }
}
