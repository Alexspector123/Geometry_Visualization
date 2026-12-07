import { BaseTool, InteractionContext, PreviewElement } from '@/interface/Tool';
import { getSmartPoint, setCursor } from '@/util';
import { addPoint } from '../addPoint';

export class PointTool extends BaseTool {
  id = 'point';
  label = 'Point';

  hint() {
    return 'Click to add a point';
  }

  onPointerDown(ctx: InteractionContext) {
    if (ctx.hit?.type === 'POINT') return;

    addPoint(ctx);
  }

  onPointerMove(ctx: InteractionContext) {
    setCursor(ctx.hit ? 'pointer' : 'default');
  }

  getPreview(ctx: InteractionContext): PreviewElement {
    const { pos } = getSmartPoint(ctx);
    return { type: 'point', point: pos };
  }
}
