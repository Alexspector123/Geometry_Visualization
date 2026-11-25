import { InteractionContext } from '@/interface';
import { getSmartPoint } from '@/util';

const ATTACHABLE_TYPES = new Set(['GRAPH', 'LINE', 'CIRCLE']);

export const addPoint = (ctx: InteractionContext) => {
  const { actions, data } = ctx;
  const { elements } = data;

  const { pos, hit } = getSmartPoint(ctx);

  if (hit?.type === 'POINT') {
    const existing = elements.get(hit.id);
    return {
      currentPointId: hit.id,
      currentPointLabel: hit.label,
      posForPreview: existing?.params ?? pos,
    };
  }

  const currentPointId = crypto.randomUUID();
  const currentPointLabel = actions.getNextAvailableLabel('POINT');

  const host = hit?.label && ATTACHABLE_TYPES.has(hit.type) ? hit : null;

  const definition = host
    ? `PointOn(${host.label}, ${pos.x}, ${pos.y})`
    : `Point(${pos.x}, ${pos.y})`;

  actions.addElement({
    id: currentPointId,
    label: currentPointLabel,
    definition,
    type: 'POINT',
    color: '#696969',
    isVisible: true,
    params: { ...pos },
    parents: host ? [host.id] : [],
    children: [],
  });

  return { currentPointId, currentPointLabel, posForPreview: { ...pos } };
};
