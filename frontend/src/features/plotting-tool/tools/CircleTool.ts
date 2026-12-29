import { BaseTool, InteractionContext, PreviewElement } from '@/interface/Tool';
import { circlePlaneFromPoints, getSmartPoint, setCursor } from '@/util';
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

    const anchor = this.anchorOf(ctx, this.selectedPoints[0]);
    const { currentPointId, currentPointLabel } = addPoint(ctx, anchor);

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
      color: '',
      colorRole: 'construction',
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
    const center = this.anchorOf(ctx, this.selectedPoints[0]);
    const { pos } = getSmartPoint(ctx, center);

    if (this.selectedPoints.length === 0 || !center) return { type: 'point', point: pos };

    const { radius, normalAxis } = circlePlaneFromPoints(center, pos);
    return {
      type: 'circle',
      center: { x: center.x, y: center.y, z: center.z ?? 0 },
      radius,
      normalAxis,
    };
  }
}
