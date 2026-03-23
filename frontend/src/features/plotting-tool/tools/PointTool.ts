import { BaseTool, InteractionContext } from '@/interface/Tool';
import { findLeafRaw, identifyHitTarget, subdivisionSolve } from '@/util/geometry';

export class PointTool extends BaseTool {
  id = 'point';
  label = 'Point';

  onPointerDown(ctx: InteractionContext) {
    const { actions } = ctx;

    const hit = identifyHitTarget(ctx, 15);

    if (hit.type === 'POINT') return;

    const newLabel = actions.getNextAvailableLabel('POINT');
    let definition = '';
    let parents: string[] = [];

    if (hit.type === 'GRAPH' || hit.type === 'LINE') {
      definition = `PointOn(${hit.label})`;
      parents = [hit.id!];
    } else {
      definition = `Point(${hit.x.toFixed(2)}, ${hit.y.toFixed(2)})`;
      parents = [];
    }

    actions.addElement({
      id: crypto.randomUUID(),
      label: newLabel,
      definition: definition,
      type: 'POINT',
      color: '#ff0000',
      isVisible: true,
      params: { x: hit.x, y: hit.y, z: 0 },
      parents: parents,
      children: [],
    });
  }

  onPointerMove(ctx: InteractionContext) {
    const { point, data } = ctx;
    const { quadtrees, zoom } = data;
    const threshold = 4 / (zoom || 40);
    let isOverGraph = false;

    for (const tree of Object.values(quadtrees)) {
      const leaf = findLeafRaw(tree as any, point.x, point.y);

      if (leaf) {
        const precise = subdivisionSolve(tree.compiledF, leaf, 10);
        const dist = Math.hypot(point.x - precise.x, point.y - precise.y);

        if (dist < threshold) {
          isOverGraph = true;
          break;
        }
      }
    }

    document.body.style.cursor = isOverGraph ? 'pointer' : 'default';
  }
}
