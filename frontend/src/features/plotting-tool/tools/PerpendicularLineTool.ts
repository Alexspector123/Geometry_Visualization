import { THRESHOLD } from '@/constants/Threshold';
import { BaseTool, InteractionContext } from '@/interface/Tool';
import { useToolStore } from '@/stores';
import { getSmartPoint, snapToGrid } from '@/util';
import { hitManager } from '../hit/HitTestManager';

export class PerpendicularLineTool extends BaseTool {
  id = 'perpendicularLine';
  label = 'PerpendicularLine';
  private selectedPoint: { id: string; label: string } | null = null;
  private selectedLine: { id: string; label: string } | null = null;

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

    if (hit?.type === 'POINT') {
      this.selectedPoint = { id: hit.id, label: hit.label };
    } else if (hit?.type === 'LINE') {
      this.selectedLine = { id: hit.id, label: hit.label };
    } else {
      const newPointId = crypto.randomUUID();
      const newLabel = actions.getNextAvailableLabel('POINT');
      let finalPos = { x: point.x, y: point.y };

      let definition = '';
      let parents: string[] = [];

      if (hit && (hit.type === 'GRAPH' || hit.type === 'LINE')) {
        definition = `PointOn(${hit.label})`;
        parents = [hit.id!];
        if (hit.data) finalPos = { x: hit.data.x, y: hit.data.y };
      } else {
        const gx = snapToGrid(ctx.point.x, data.gridStep);
        const gy = snapToGrid(ctx.point.y, data.gridStep);
        const distToGrid = Math.hypot(ctx.point.x - gx, ctx.point.y - gy);

        if (distToGrid < THRESHOLD / data.zoom) {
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
        id: newPointId,
        label: newLabel,
        definition: definition,
        type: 'POINT',
        color: '#696969',
        isVisible: true,
        params: { ...finalPos, z: 0 },
        parents: hit && (hit.type === 'GRAPH' || hit.type === 'LINE') ? [hit.id!] : [],
        children: [],
      });
      this.selectedPoint = { id: newPointId, label: newLabel };
    }

    const previewPoints: any[] = [];
    if (this.selectedPoint) {
      const previewPointt = elements.get(this.selectedPoint.id);
      if (previewPointt) previewPoints.push(previewPointt.params);
    }
    if (this.selectedLine) {
      const previewLine = elements.get(this.selectedLine.id);
      if (previewLine) {
        const { p1, p2, a, b, c } = previewLine.params;
        if (p1 && p2) {
          previewPoints.push(p1, p2);
        } else {
          previewPoints.push({ x: 0, y: -c / b }, { x: 1, y: (-c - a) / b });
        }
      }
    }
    useToolStore.getState().setPreview({ points: previewPoints });

    if (this.selectedPoint?.id && this.selectedLine?.id) {
      const point = this.selectedPoint;
      const line = this.selectedLine;
      const newLineLabel = actions.getNextAvailableLabel('LINE');

      actions.addElement({
        id: crypto.randomUUID(),
        label: newLineLabel,
        definition: `Perpendicular(${line.label},${point.label})`,
        type: 'LINE',
        color: '#0000ff',
        isVisible: true,
        parents: [point.id, line.id],
        children: [],
        params: undefined,
      });

      this.selectedPoint = null;
      this.selectedLine = null;
      useToolStore.getState().setPreview({ points: [] });
    }
  }

  onPointerMove(ctx: InteractionContext) {
    const { pos, hit } = getSmartPoint(ctx, THRESHOLD);

    useToolStore.getState().setPreview({
      currentPoint: pos,
    });

    document.body.style.cursor = hit ? 'pointer' : 'default';
  }
}
