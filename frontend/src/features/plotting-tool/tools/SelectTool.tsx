// features/plotting-tool/tools/SelectTool.ts
import { Point } from '@/interface/Point';
import { BaseTool, InteractionContext } from '@/interface/Tool';
import { findLeafRaw, subdivisionSolve } from '@/util/geometry';

export class SelectTool extends BaseTool {
  id = 'select';
  label = 'Select';

  onPointerDown(ctx: InteractionContext) {
    const target = this.checkHitAll(ctx);

    if (target) {
      console.log(
        `%c[Selected] Type: ${target.type}`,
        'color: #3b82f6; font-weight: bold;',
        target,
      );
      ctx.actions.selectObject(target.id);
    }
  }

  onPointerMove(ctx: InteractionContext) {
    const hitId = this.checkHitAll(ctx);
    document.body.style.cursor = hitId ? 'pointer' : 'default';
  }

  checkHitAll(ctx: InteractionContext) {
    const { point, data } = ctx;
    const { quadtrees, elements, zoom } = data;

    const threshold = 8 / (zoom || 40);

    for (const el of elements.values()) {
      if (el.type === 'POINT') {
        const p = el.params as Point;
        const dist = Math.hypot(point.x - p.x, point.y - p.y);
        if (dist < threshold) {
          return { type: 'POINT', id: p.id, data: p };
        }
      }
    }

    // 1. Duyệt qua tất cả Quadtrees của các phương trình
    for (const [equationId, root] of Object.entries(quadtrees)) {
      // 2. Tìm node lá chứa tọa độ chuột (O(log n))
      const leaf = findLeafRaw(root, point.x, point.y);

      if (leaf) {
        // 3. IA Refinement: Kiểm tra xem thực sự có nghiệm f(x,y)=0 gần đó không
        const precise = subdivisionSolve((root as any).compiledF, leaf, 15);
        const dist = Math.hypot(point.x - precise.x, point.y - precise.y);

        if (dist < threshold) {
          return {
            type: 'GRAPH',
            id: equationId,
            exactPoint: precise,
            expression: (root as any).expression,
          };
        }
      }
    }
    return null;
  }

  // Reset cursor khi chuyển tool
  onDeactivate() {
    document.body.style.cursor = 'default';
  }
}
