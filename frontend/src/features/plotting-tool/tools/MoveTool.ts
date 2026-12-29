import { BaseTool, InteractionContext, Vec3 } from '@/interface';
import { cameraFacingAxis, intersectAxisPlane, setCursor, worldRayToLogical } from '@/util';

interface IDragPlane {
  // Axis held constant during the drag
  axis: number;
  // Logical coordinate of the plane along that axis
  constant: number;
}

export class MoveTool extends BaseTool {
  id = 'move';
  label = 'Move';
  private draggingId: string | null = null;
  // Logical in 3D
  // world in 2D
  private lastMousePos: Vec3 | null = null;
  private dragPlane: IDragPlane | null = null;
  // Flag to track if the element has been moved during the drag operation
  private hasMoved = false;

  hint() {
    return 'Drag an object to move it';
  }

  // Get the pointer position in the drag coordinate space
  // Intersect the pointer ray with the fixed drag plane in 3D
  private probe(ctx: InteractionContext): Vec3 | null {
    const { point, is3D, ray, data } = ctx;
    if (!is3D) return { x: point.x, y: point.y, z: point.z };
    if (!ray || !this.dragPlane) return null;

    const logicalRay = worldRayToLogical(ray, data.viewport);
    return intersectAxisPlane(logicalRay, this.dragPlane.axis, this.dragPlane.constant);
  }

  onPointerDown(ctx: InteractionContext) {
    const { point, hit, event, is3D, camera, data } = ctx;
    if (!hit) return;

    this.draggingId = hit.id;
    this.hasMoved = false;
    this.dragPlane = null;

    if (is3D && camera) {
      // Keep the drag plane aligned with the grabbed point
      const anchor = hit.data ?? data.elements.get(hit.id)?.params;
      const axis = cameraFacingAxis(camera);
      const coordinate = anchor ? [anchor.x, anchor.y, anchor.z ?? 0][axis] : undefined;
      // Fall back to the origin when no valid anchor is available
      this.dragPlane = { axis, constant: Number.isFinite(coordinate) ? (coordinate as number) : 0 };
    }

    this.lastMousePos = this.probe(ctx) ?? { x: point.x, y: point.y, z: point.z };

    if (event) event.stopPropagation();
  }

  onPointerMove(ctx: InteractionContext) {
    if (!this.draggingId || !this.lastMousePos) {
      setCursor(ctx.hit ? 'move' : 'default');
      return;
    }

    const { actions, ray, is3D } = ctx;

    const probe = this.probe(ctx);
    // Skip this frame when the ray is parallel to the drag plane
    if (!probe) return;

    const delta = {
      x: probe.x - this.lastMousePos.x,
      y: probe.y - this.lastMousePos.y,
      z: probe.z - this.lastMousePos.z,
    };

    if (delta.x !== 0 || delta.y !== 0 || (is3D && delta.z !== 0)) {
      actions.moveElement(this.draggingId, delta, probe, ray);
      this.lastMousePos = probe;
      this.hasMoved = true;
    }
  }

  onPointerUp(ctx: InteractionContext) {
    if (this.draggingId && this.hasMoved) {
      ctx.actions.moveElement(this.draggingId, { x: 0, y: 0, z: 0 }, undefined, ctx.ray, true);
    }
    this.draggingId = null;
    this.lastMousePos = null;
    this.dragPlane = null;
    this.hasMoved = false;
    setCursor('default');
  }
}
