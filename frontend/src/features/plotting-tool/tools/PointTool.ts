import { THRESHOLD } from '@/constants/Threshold';
import { BaseTool, InteractionContext } from '@/interface/Tool';
import { snapToGrid } from '@/util';
import { hitManager } from '../hit/HitTestManager';

export class PointTool extends BaseTool {
  id = 'point';
  label = 'Point';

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

    if (hit?.type === 'POINT') return;

    const newLabel = actions.getNextAvailableLabel('POINT');
    let definition = '';
    let parents: string[] = [];
    let finalPos = { x: ctx.point.x, y: ctx.point.y };

    if (hit && hit.label && (hit.type === 'GRAPH' || hit.type === 'LINE')) {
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
      id: crypto.randomUUID(),
      label: newLabel,
      definition: definition,
      type: 'POINT',
      params: { ...finalPos, z: 0 },
      parents: parents,
      children: [],
      color: '#696969',
      isVisible: true,
    });
  }

  onPointerMove(ctx: InteractionContext) {
    const hit = hitManager.hit({
      point: ctx.point,
      threshold: THRESHOLD / ctx.data.zoom,
      zoom: ctx.data.zoom,
      quadtrees: ctx.data.quadtrees,
      elements: ctx.data.elements,
    });

    document.body.style.cursor = hit ? 'pointer' : 'default';
  }
}
