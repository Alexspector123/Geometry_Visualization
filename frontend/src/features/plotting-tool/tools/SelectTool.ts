import { BaseTool, InteractionContext } from '@/interface/Tool';

export class SelectTool extends BaseTool {
  id = 'select';
  label = 'Select';

  onPointerDown(ctx: InteractionContext) {
    ctx.actions.selectObject(ctx.hit?.id ?? null);
  }

  onPointerMove(ctx: InteractionContext) {
    document.body.style.cursor = ctx.hit ? 'pointer' : 'default';
  }
}
