import { BaseTool, InteractionContext } from '@/interface/Tool';
import { useToolStore } from '@/stores/toolStore';
import { getSmartPoint } from '@/util';
import { addPoint } from '../addPoint';

export class PointTool extends BaseTool {
  id = 'point';
  label = 'Point';

  onPointerDown(ctx: InteractionContext) {
    // Clicking an existing point must not stack a second one on top of it
    if (ctx.hit?.type === 'POINT') return;

    addPoint(ctx);
  }

  onPointerMove(ctx: InteractionContext) {
    const { pos, hit } = getSmartPoint(ctx);

    useToolStore.getState().setPreview({ currentPoint: pos });

    document.body.style.cursor = hit ? 'pointer' : 'default';
  }
}
