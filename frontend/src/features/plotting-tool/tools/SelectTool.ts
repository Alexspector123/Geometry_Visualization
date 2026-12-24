import { BaseTool, InteractionContext } from '@/interface/Tool';
import { setCursor } from '@/util';

export class SelectTool extends BaseTool {
  id = 'select';
  label = 'Select';

  hint() {
    return 'Click an object to select it';
  }

  onPointerDown(ctx: InteractionContext) {
    ctx.actions.selectObject(ctx.hit?.id ?? null);
  }

  onPointerMove(ctx: InteractionContext) {
    setCursor(ctx.hit ? 'pointer' : 'default');
  }
}
