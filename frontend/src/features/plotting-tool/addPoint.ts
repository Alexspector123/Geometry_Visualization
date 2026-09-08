import { THRESHOLD } from '@/constants/Threshold';
import { InteractionContext } from '@/interface';
import { IHitResult } from '@/interface/HitTest';
import { snapToGrid } from '@/util';

export const addPoint = (hit: IHitResult | null, ctx: InteractionContext) => {
  const { actions, data, point } = ctx;
  const { elements } = data;

  let currentPointId: string;
  let currentPointLabel: string;
  let posForPreview: { x: number; y: number; z: number };

  if (hit?.type === 'POINT') {
    currentPointId = hit.id!;
    currentPointLabel = hit.label!;
    const existingPoint = elements.get(currentPointId);
    posForPreview = existingPoint?.params || { x: hit.data.x, y: hit.data.y, z: 0 };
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
      id: currentPointId,
      label: currentPointLabel,
      definition: definition,
      type: 'POINT',
      color: '#696969',
      isVisible: true,
      params: { ...finalPos, z: 0 },
      parents: parents,
      children: [],
    });
    posForPreview = { ...finalPos, z: 0 };
  }
  return { currentPointId, currentPointLabel, posForPreview };
};
