import { THRESHOLD } from '@/constants/Threshold';
import { BaseTool, InteractionContext } from '@/interface/Tool';
import { hitManager } from '../hit/HitTestManager';

export class SelectTool extends BaseTool {
  id = 'select';
  label = 'Select';

  private getHitContext(ctx: InteractionContext) {
    return {
      point: ctx.point,
      threshold: THRESHOLD / (2 * (ctx.data.zoom || 40)),
      zoom: ctx.data.zoom,
      elements: ctx.data.elements,
      quadtrees: ctx.data.quadtrees,
    };
  }

  onPointerDown(ctx: InteractionContext) {
    const result = hitManager.hit(this.getHitContext(ctx));
    if (result) {
      console.log('[Selected]', result);
      ctx.actions.selectObject(result.id);
    } else {
      ctx.actions.selectObject(null);
    }
  }

  onPointerMove(ctx: InteractionContext) {
    const hit = hitManager.hit(this.getHitContext(ctx));
    document.body.style.cursor = hit ? 'pointer' : 'default';
  }
}
