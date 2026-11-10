import { InteractionContext } from '@/interface';
import { snapToGrid } from '@/util';

export const addPoint = (ctx: InteractionContext) => {
  const { actions, data, point, hit, pickRadius } = ctx;
  const { elements } = data;

  if (hit?.type === 'POINT') {
    const existingPoint = elements.get(hit.id);
    return {
      currentPointId: hit.id,
      currentPointLabel: hit.label,
      posForPreview: existingPoint?.params ?? { x: hit.data.x, y: hit.data.y, z: 0 },
    };
  }

  const currentPointId = crypto.randomUUID();
  const currentPointLabel = actions.getNextAvailableLabel('POINT');

  let definition = '';
  let parents: string[] = [];
  let finalPos = { x: point.x, y: point.y };

  if (hit?.label && (hit.type === 'GRAPH' || hit.type === 'LINE')) {
    definition = `PointOn(${hit!.label})`;
    parents = [hit!.id];
    if (hit!.data) finalPos = { x: hit!.data.x, y: hit!.data.y };
  } else {
    const gx = snapToGrid(point.x, data.gridStep);
    const gy = snapToGrid(point.y, data.gridStep);

    if (Math.hypot(point.x - gx, point.y - gy) < pickRadius) {
      finalPos = { x: gx, y: gy };
    } else {
      finalPos = { x: snapToGrid(point.x, 0.01), y: snapToGrid(point.y, 0.01) };
    }
    definition = `Point(${finalPos.x}, ${finalPos.y})`;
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

  return { currentPointId, currentPointLabel, posForPreview: { ...finalPos, z: 0 } };
};
