import { BaseTool, InteractionContext } from '@/interface/Tool';

export class DeleteTool extends BaseTool {
  id = 'delete';
  label = 'Delete';

  onPointerDown(ctx: InteractionContext) {
    const { hit, actions } = ctx;
    if (!hit) return;

    // removeElement cascades to children, so deleting a parent point drops its constructions
    actions.removeElement(hit.id);
  }

  onPointerMove(ctx: InteractionContext) {
    document.body.style.cursor = ctx.hit ? 'pointer' : 'default';
  }
}
