import { InteractionContext } from '@/interface';
import { getSmartPoint } from '@/util';
import { hitManager } from './hit/HitTestManager';

const ATTACHABLE_TYPES = new Set(['GRAPH', 'LINE', 'CIRCLE']);

export const addPoint = (ctx: InteractionContext, anchor?: { x: number; y: number; z?: number }) => {
  const { actions, data, is3D } = ctx;
  const { elements } = data;

  const { pos, hit } = getSmartPoint(ctx, anchor);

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

  const refined =
    host?.type === 'GRAPH'
      ? hitManager.refine(
          host.id,
          host.type,
          is3D ? '3D' : '2D',
          pos.x,
          pos.y,
          is3D ? (pos.z ?? 0) : null,
          ctx.pickRadius,
        )
      : null;
  const finalPos = refined ? { ...pos, ...refined } : pos;

  const definition = host
    ? is3D
      ? `PointOn(${host.label}, ${finalPos.x}, ${finalPos.y}, ${finalPos.z ?? 0})`
      : `PointOn(${host.label}, ${finalPos.x}, ${finalPos.y})`
    : is3D
      ? `Point(${finalPos.x}, ${finalPos.y}, ${finalPos.z ?? 0})`
      : `Point(${finalPos.x}, ${finalPos.y})`;

  actions.addElement({
    id: currentPointId,
    label: currentPointLabel,
    definition,
    type: 'POINT',
    color: '',
    colorRole: 'point',
    isVisible: true,
    params: { ...finalPos },
    parents: host ? [host.id] : [],
    children: [],
  });

  return { currentPointId, currentPointLabel, posForPreview: { ...finalPos } };
};
