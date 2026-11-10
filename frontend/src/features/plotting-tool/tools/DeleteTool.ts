import { THRESHOLD } from '@/constants/Threshold';
import { getCompiled } from '@/core/solvers/compiledCache';
import { IPoint } from '@/interface/Point';
import { BaseTool, InteractionContext } from '@/interface/Tool';
import { findLeafRaw, subdivisionSolve } from '@/util/geometry';

export class DeleteTool extends BaseTool {
  id = 'delete';
  label = 'Delete';

  onPointerDown(ctx: InteractionContext) {
    const { point, data, actions } = ctx;
    const { elements, quadtrees, zoom } = data;

    const threshold = THRESHOLD / (zoom || 40);

    // Delete point as Ray Casting
    for (const el of elements.values()) {
      if (el.type === 'POINT') {
        const p = el.params as IPoint;
        const dist = Math.hypot(point.x - p.x, point.y - p.y);

        if (dist < threshold) {
          actions.removeElement(el.id);
          console.log(`[Delete] Removed Point: ${el.label}`);
          return;
        }
      }
    }

    // Delete Graph (Quadtree)
    for (const [id, root] of Object.entries(quadtrees)) {
      const leaf = findLeafRaw(root as any, point.x, point.y);
      const compiledF = getCompiled(id);

      if (leaf && compiledF) {
        const precise = subdivisionSolve(compiledF, leaf, 12);
        const dist = Math.hypot(point.x - precise.x, point.y - precise.y);

        if (dist < threshold) {
          actions.removeElement(id);
          console.log(`[Delete] Removed Graph: ${id}`);
          return;
        }
      }
    }

    // Delete the line type
    for (const el of elements.values()) {
      if (el.type === 'LINE' && el.params.a !== undefined) {
        const { a, b, c } = el.params;
        const dist = Math.abs(a * point.x + b * point.y + c) / Math.sqrt(a * a + b * b);

        if (dist < threshold) {
          actions.removeElement(el.id);
          console.log(`[Delete] Removed Line: ${el.label}`);
          return;
        }
      }
    }
  }

  onPointerMove() {
    document.body.style.cursor = 'pointer';
  }
}
