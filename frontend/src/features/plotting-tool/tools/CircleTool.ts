import { BaseTool, InteractionContext } from '@/interface/Tool';
import { useToolStore } from '@/stores';
import { getSmartPoint } from '@/util';
import { addPoint } from '../addPoint';

export class CircleTool extends BaseTool {
  id = 'circle';
  label = 'Circle';
  private selectedPoints: { id: string; label: string }[] = [];

  onPointerDown(ctx: InteractionContext) {
    const { actions } = ctx;

    const { currentPointId, currentPointLabel, posForPreview } = addPoint(ctx);

    // Centre and rim point must differ, otherwise the radius is zero
    if (this.selectedPoints.length > 0 && this.selectedPoints[0].id === currentPointId) return;

    this.selectedPoints.push({ id: currentPointId, label: currentPointLabel });

    if (this.selectedPoints.length === 1) {
      useToolStore.getState().setPreview({ points: [posForPreview] });
      return;
    }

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
    useToolStore.getState().setPreview({ points: [] });
  }

  onPointerMove(ctx: InteractionContext): void {
    const { pos, hit } = getSmartPoint(ctx);

    useToolStore.getState().setPreview({ currentPoint: pos });

    document.body.style.cursor = hit ? 'pointer' : 'default';
  }
}
