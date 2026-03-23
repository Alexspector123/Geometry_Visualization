import { BaseTool, InteractionContext } from '@/interface/Tool';
import { snapToGrid } from '@/util';
import { hitManager } from '../hit/HitTestManager';

export class SegmentTool extends BaseTool {
  id = 'segment';
  label = 'Segment';
  private readonly THRESHOLD = 8;
  private selectedPoints: { id: string; label: string }[] = [];

  onPointerDown(ctx: InteractionContext) {
    const { actions, data, point } = ctx;
    const { zoom, elements, quadtrees } = data;

    const hit = hitManager.hit({
      point: point,
      threshold: this.THRESHOLD / (zoom || 40),
      quadtrees: quadtrees,
      zoom: zoom || 40,
      elements: elements,
    });
    let currentPointId: string;
    let currentPointLabel: string;

    if (hit?.type === 'POINT') {
      currentPointId = hit.id!;
      currentPointLabel = hit.label!;
    } else {
      currentPointId = crypto.randomUUID();
      currentPointLabel = actions.getNextAvailableLabel('POINT');

      let definition = '';
      let parents: string[] = [];
      let finalPos = { x: point.x, y: point.y };

      if (hit && (hit.type === 'GRAPH' || hit.type === 'LINE')) {
        definition = `PointOn(${hit.label})`;
        parents = [hit.id!];
        if (hit.data) finalPos = { x: hit.data.x, y: hit.data.y };
      } else {
        const gx = snapToGrid(ctx.point.x, data.gridStep);
        const gy = snapToGrid(ctx.point.y, data.gridStep);
        const distToGrid = Math.hypot(ctx.point.x - gx, ctx.point.y - gy);

        if (distToGrid < this.THRESHOLD / data.zoom) {
          definition = `Point(${gx}, ${gy})`;
          finalPos = { x: gx, y: gy };
        } else {
          const rx = snapToGrid(ctx.point.x, 0.01);
          const ry = snapToGrid(ctx.point.y, 0.01);
          finalPos = { x: rx, y: ry };
          definition = `Point(${rx}, ${ry})`;
        }
      }
      actions.addElement({
        id: currentPointId,
        label: currentPointLabel,
        definition: definition,
        type: 'POINT',
        color: '#ff0000',
        isVisible: true,
        params: { ...finalPos, z: 0 },
        parents: parents,
        children: [],
      });
    }

    if (this.selectedPoints.find((p) => p.id === currentPointId)) return;

    this.selectedPoints.push({ id: currentPointId, label: currentPointLabel });

    if (this.selectedPoints.length === 2) {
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
    }
  }
}
