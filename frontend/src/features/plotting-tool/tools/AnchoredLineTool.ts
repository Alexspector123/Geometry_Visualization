import { BaseTool, InteractionContext, PreviewElement, Vec3 } from '@/interface/Tool';
import {
  clipLineToViewport,
  getSmartPoint,
  lineDirectionFromParams,
  lineImplicitFromPoints,
  setCursor,
} from '@/util';
import { addPoint } from '../addPoint';

export abstract class AnchoredLineTool extends BaseTool {
  protected abstract readonly constructorName: string;

  private selectedPoint: { id: string; label: string } | null = null;
  private selectedLine: { id: string; label: string } | null = null;

  hint() {
    if (this.selectedLine) return 'Click the point the new line goes through';
    if (this.selectedPoint) return 'Click the line to build from';
    return 'Click a line, then a point';
  }

  onPointerDown(ctx: InteractionContext) {
    const { actions, hit } = ctx;

    if (hit?.type === 'POINT') {
      this.selectedPoint = { id: hit.id, label: hit.label };
    } else if (hit?.type === 'LINE') {
      this.selectedLine = { id: hit.id, label: hit.label };
    } else {
      const { currentPointId, currentPointLabel } = addPoint(ctx);
      this.selectedPoint = { id: currentPointId, label: currentPointLabel };
    }

    if (!this.selectedPoint || !this.selectedLine) return;

    const anchor = this.selectedPoint;
    const line = this.selectedLine;

    actions.addElement({
      id: crypto.randomUUID(),
      label: actions.getNextAvailableLabel('LINE'),
      definition: `${this.constructorName}(${line.label}, ${anchor.label})`,
      type: 'LINE',
      color: '',
      colorRole: 'construction',
      isVisible: true,
      parents: [anchor.id, line.id],
      children: [],
      params: undefined,
    });

    this.selectedPoint = null;
    this.selectedLine = null;
  }

  onPointerMove(ctx: InteractionContext) {
    setCursor(ctx.hit ? 'pointer' : 'default');
  }

  onDeactivate() {
    this.selectedPoint = null;
    this.selectedLine = null;
  }

  getPreview(ctx: InteractionContext): PreviewElement {
    const { elements, viewport } = ctx.data;

    const anchor = this.anchorOf(ctx, this.selectedPoint);
    const { pos } = getSmartPoint(ctx, anchor);
    const hostLine = this.selectedLine && elements.get(this.selectedLine.id)?.params;

    // No host line yet: nothing to be parallel/perpendicular to — just the ghost point
    if (!hostLine) {
      const base: Vec3 = anchor ? { x: anchor.x, y: anchor.y, z: anchor.z ?? 0 } : pos;
      return { type: 'point', point: base };
    }

    const dir = lineDirectionFromParams(hostLine);
    if (!dir) return { type: 'point', point: pos };

    const d = this.constructorName === 'Perpendicular' ? { x: -dir.y, y: dir.x } : dir;
    const base = anchor ?? pos;

    const { a, b, c } = lineImplicitFromPoints(base, { x: base.x + d.x, y: base.y + d.y });
    const clipped = clipLineToViewport(a, b, c, viewport);
    if (!clipped) return { type: 'point', point: pos };

    return {
      type: 'line',
      points: [
        { x: clipped[0].x, y: clipped[0].y, z: 0 },
        { x: clipped[1].x, y: clipped[1].y, z: 0 },
      ],
    };
  }
}
