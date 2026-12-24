import { BaseTool, InteractionContext } from '@/interface';
import { setCursor } from '@/util';

export class MoveTool extends BaseTool {
  id = 'move';
  label = 'Move';
  private draggingId: string | null = null;
  private lastMousePos: { x: number; y: number; z: number } | null = null;
  // Flag to track if the element has been moved during the drag operation
  private hasMoved = false;

  hint() {
    return 'Drag an object to move it';
  }

  onPointerDown(ctx: InteractionContext) {
    const { point, hit, event } = ctx;
    if (!hit) return;

    this.draggingId = hit.id;
    this.lastMousePos = { x: point.x, y: point.y, z: point.z };
    this.hasMoved = false;

    if (event) event.stopPropagation();
  }

  onPointerMove(ctx: InteractionContext) {
    if (!this.draggingId || !this.lastMousePos) {
      setCursor(ctx.hit ? 'move' : 'default');
      return;
    }

    const { point, actions, ray, is3D, data } = ctx;

    const scale = is3D ? (data.viewport?.scale ?? 1) : 1;
    const delta = {
      x: (point.x - this.lastMousePos.x) / scale,
      y: (point.y - this.lastMousePos.y) / scale,
      z: ((point.z || 0) - (this.lastMousePos.z || 0)) / scale,
    };

    if (delta.x !== 0 || delta.y !== 0) {
      actions.moveElement(this.draggingId, delta, { x: point.x, y: point.y }, ray);
      this.lastMousePos = { x: point.x, y: point.y, z: point.z || 0 };
      this.hasMoved = true;
    }
  }

  onPointerUp(ctx: InteractionContext) {
    if (this.draggingId && this.hasMoved) {
      ctx.actions.moveElement(this.draggingId, { x: 0, y: 0, z: 0 }, undefined, ctx.ray, true);
    }
    this.draggingId = null;
    this.lastMousePos = null;
    this.hasMoved = false;
    setCursor('default');
  }
}
