import { THRESHOLD } from '@/constants/Threshold';
import { BaseTool, InteractionContext } from '@/interface/Tool';
import { useToolStore } from '@/stores';
import { getSmartPoint } from '@/util';
import { addPoint } from '../addPoint';
import { hitManager } from '../hit/HitTestManager';

export class SegmentTool extends BaseTool {
  id = 'segment';
  label = 'Segment';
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

    if (this.selectedPoints.find((p) => p.id === currentPointId)) return;

    this.selectedPoints.push({ id: currentPointId, label: currentPointLabel });
    if (this.selectedPoints.length === 1) {
      useToolStore.getState().setPreview({ points: [posForPreview] });
    } else if (this.selectedPoints.length === 2) {
      const [p1, p2] = this.selectedPoints;
      const newLineLabel = actions.getNextAvailableLabel('LINE');

      actions.addElement({
        id: crypto.randomUUID(),
        label: newLineLabel,
        definition: `Segment(${p1.label}, ${p2.label})`,
        type: 'LINE',
        color: '#0000ff',
        isVisible: true,
        parents: [p1.id, p2.id],
        children: [],
        params: undefined,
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
