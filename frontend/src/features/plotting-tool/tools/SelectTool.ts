import { BaseTool, InteractionContext } from '@/interface/Tool';
import { hitManager } from '../hit/HitTestManager';

export class SelectTool extends BaseTool {
  id = 'select';
  label = 'Select';

  private getHitContext(ctx: InteractionContext) {
    return {
      point: ctx.point,
      threshold: 4 / (ctx.data.zoom || 40),
      zoom: ctx.data.zoom,
      elements: ctx.data.elements,
      quadtrees: ctx.data.quadtrees,
    };
  }

  onPointerDown(ctx: InteractionContext) {
    const result = hitManager.hit(this.getHitContext(ctx));
    if (result) {
      console.log(`%c[Selected] ${result.type}`, 'color: #3b82f6', result);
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
