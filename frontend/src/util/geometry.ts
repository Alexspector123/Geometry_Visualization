import { InteractionContext } from '@/interface';
import { snapToGrid } from './snap';

export const getSmartPoint = (ctx: InteractionContext) => {
  const { point, data, hit, pickRadius } = ctx;

  if (hit?.data) {
    return { pos: { x: hit.data.x, y: hit.data.y, z: hit.data.z ?? 0 }, hit };
  }

  const gx = snapToGrid(point.x, data.gridStep);
  const gy = snapToGrid(point.y, data.gridStep);

  if (Math.hypot(point.x - gx, point.y - gy) < pickRadius) {
    return { pos: { x: gx, y: gy, z: 0 }, hit: null };
  }

  return {
    pos: {
      x: snapToGrid(point.x, 0.01),
      y: snapToGrid(point.y, 0.01),
      z: 0,
    },
    hit: null,
  };
};
