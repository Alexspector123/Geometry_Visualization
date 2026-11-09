import { THRESHOLD } from '@/constants/Threshold';
import { BaseTool, InteractionContext } from '@/interface/Tool';
import { useToolStore } from '@/stores';
import { getSmartPoint } from '@/util';
import { addPoint } from '../addPoint';
import { hitManager } from '../hit/HitTestManager';

export class CircleTool extends BaseTool {
  id = 'circle';
  label = 'Circle';
  private selectedPoints: { id: string; label: string }[] = [];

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

    const addedPoint = addPoint(hit, ctx);
    const { currentPointId, currentPointLabel, posForPreview } = addedPoint;

    if (this.selectedPoints.length > 0 && this.selectedPoints[0].id === currentPointId) return;

    this.selectedPoints.push({ id: currentPointId, label: currentPointLabel });

    if (this.selectedPoints.length === 1) {
      useToolStore.getState().setPreview({ points: [posForPreview] });
    } else if (this.selectedPoints.length === 2) {
      const [A, B] = this.selectedPoints;
      const newCircleLabel = actions.getNextAvailableLabel('CIRCLE');

      actions.addElement({
        id: crypto.randomUUID(),
        label: newCircleLabel,
        definition: `Circle(${A.label}, ${B.label})`,
        type: 'CIRCLE',
        parents: [A.id, B.id],
        params: undefined,
        isVisible: true,
        color: '#0000ff',
        children: [],
      });

      this.selectedPoints = [];
      useToolStore.getState().setPreview({ points: [] });
    }
  }
  onPointerMove(ctx: InteractionContext): void {
    const { pos, hit } = getSmartPoint(ctx, THRESHOLD);

    useToolStore.getState().setPreview({
      currentPoint: pos,
    });

    document.body.style.cursor = hit ? 'pointer' : 'default';
  }
}
