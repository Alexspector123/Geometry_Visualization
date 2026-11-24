import { InteractionContext } from '@/interface';
import { snapToGrid } from '@/util';

const ATTACHABLE_TYPES = new Set(['GRAPH', 'LINE', 'CIRCLE']);

export const addPoint = (ctx: InteractionContext) => {
  const { actions, data, point, hit, pickRadius } = ctx;
  const { elements } = data;

  if (hit?.type === 'POINT') {
    const existing = elements.get(hit.id);
    return {
      currentPointId: hit.id,
      currentPointLabel: hit.label,
      posForPreview: existing?.params ?? { x: hit.data.x, y: hit.data.y, z: 0 },
    };
  }

  const currentPointId = crypto.randomUUID();
  const currentPointLabel = actions.getNextAvailableLabel('POINT');

  let definition = '';
  let parents: string[] = [];
  let finalPos = { x: point.x, y: point.y };

  const host = hit?.label && hit.data && ATTACHABLE_TYPES.has(hit.type) ? hit : null;

  if (host) {
    // Snapped position comes from the strategy, so it lies on the rendered object
    finalPos = { x: host.data.x, y: host.data.y };
    definition = `PointOn(${host.label}, ${finalPos.x}, ${finalPos.y})`;
    parents = [host.id];
  } else {
    const gx = snapToGrid(point.x, data.gridStep);
    const gy = snapToGrid(point.y, data.gridStep);

    finalPos =
      Math.hypot(point.x - gx, point.y - gy) < pickRadius
        ? { x: gx, y: gy }
        : { x: snapToGrid(point.x, 0.01), y: snapToGrid(point.y, 0.01) };

    definition = `Point(${finalPos.x}, ${finalPos.y})`;
  }

  actions.addElement({
    id: currentPointId,
    label: currentPointLabel,
    definition,
    type: 'POINT',
    color: '#696969',
    isVisible: true,
    params: { ...finalPos, z: 0 },
    parents,
    children: [],
  });

  return { currentPointId, currentPointLabel, posForPreview: { ...finalPos, z: 0 } };
};
