import { THRESHOLD } from '@/constants/Threshold';
import { BaseTool, InteractionContext } from '@/interface/Tool';
import { hitManager } from '../hit/HitTestManager';

export class MidpointTool extends BaseTool {
  id = 'midpoint';
  label = 'Midpoint';
  private selectedPoints: { id: string; label: string }[] = [];

  onPointerDown(ctx: InteractionContext) {
    const { actions, data, point } = ctx;
    const { quadtrees, zoom, elements } = data;

    const hit = hitManager.hit({
      point: point,
      threshold: THRESHOLD / (zoom || 40),
      quadtrees: quadtrees,
      zoom: zoom || 40,
      elements: elements,
    });

    if (hit?.type !== 'POINT') return;

    if (this.selectedPoints.find((p) => p.id === hit.id)) return;

    this.selectedPoints.push({ id: hit.id!, label: hit.label! });

    if (this.selectedPoints.length === 2) {
      const [p1, p2] = this.selectedPoints;
      const newLabel = actions.getNextAvailableLabel('POINT');

      actions.addElement({
        id: crypto.randomUUID(),
        label: newLabel,
        definition: `Midpoint(${p1.label}, ${p2.label})`,
        type: 'POINT',
        color: '#00ff00',
        isVisible: true,
        parents: [p1.id, p2.id],
        children: [],
        params: undefined,
      });

      this.selectedPoints = [];
    }
  }
}
