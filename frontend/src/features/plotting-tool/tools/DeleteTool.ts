import { BaseTool, InteractionContext } from '@/interface/Tool';
import { setCursor } from '@/util';

export class DeleteTool extends BaseTool {
  id = 'delete';
  label = 'Delete';

  hint() {
    return 'Click an object to delete it';
  }

  onPointerDown(ctx: InteractionContext) {
    const { hit, actions } = ctx;
    if (!hit) return;

    // removeElement cascades to children, so deleting a parent drops its constructions
    actions.removeElement(hit.id);
  }

  onPointerMove(ctx: InteractionContext) {
    setCursor(ctx.hit ? 'pointer' : 'default');
  }
}
