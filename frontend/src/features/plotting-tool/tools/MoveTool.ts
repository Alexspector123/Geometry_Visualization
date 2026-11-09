import { THRESHOLD } from '@/constants/Threshold';
import { BaseTool, InteractionContext } from '@/interface';
import { hitManager } from '../hit/HitTestManager';

export class MoveTool extends BaseTool {
  id = 'move';
  label = 'Move';
  private draggingId: string | null = null;
  private lastMousePos: { x: number; y: number; z: number } | null = null;

  onPointerDown(ctx: InteractionContext) {
    const { point, data, event } = ctx;
    const hit = hitManager.hit({
      point,
      threshold: THRESHOLD / data.zoom,
      quadtrees: data.quadtrees,
      zoom: data.zoom,
      elements: data.elements,
    });

    if (hit) {
      this.draggingId = hit.id;
      this.lastMousePos = { x: point.x, y: point.y, z: point.z };

      if (event) event.stopPropagation();
    }
  }

  onPointerMove(ctx: InteractionContext) {
    if (!this.draggingId || !this.lastMousePos) {
      const hover = hitManager.hit({
        point: ctx.point,
        threshold: THRESHOLD / ctx.data.zoom,
        quadtrees: ctx.data.quadtrees,
        zoom: ctx.data.zoom,
        elements: ctx.data.elements,
      });
      document.body.style.cursor = hover ? 'move' : 'default';
      return;
    }

    const { point, actions } = ctx;

    const delta = {
      x: point.x - this.lastMousePos.x,
      y: point.y - this.lastMousePos.y,
      z: (point.z || 0) - (this.lastMousePos.z || 0),
    };

    if (Math.abs(delta.x) > 0 || Math.abs(delta.y) > 0) {
      actions.moveElement(this.draggingId, delta);

      this.lastMousePos = { x: point.x, y: point.y, z: point.z || 0 };
    }
  }

  onPointerUp() {
    this.draggingId = null;
    this.lastMousePos = null;
    document.body.style.cursor = 'default';
  }
}
