import { BaseTool, InteractionContext } from '@/interface/Tool';
import { useToolStore } from '@/stores';
import { getSmartPoint } from '@/util';
import { addPoint } from '../addPoint';

export class PerpendicularLineTool extends BaseTool {
  id = 'perpendicularLine';
  label = 'PerpendicularLine';
  private selectedPoint: { id: string; label: string } | null = null;
  private selectedLine: { id: string; label: string } | null = null;

  onPointerDown(ctx: InteractionContext) {
    const { actions, data, hit } = ctx;
    const { elements } = data;

    if (hit?.type === 'POINT') {
      this.selectedPoint = { id: hit.id, label: hit.label };
    } else if (hit?.type === 'LINE') {
      this.selectedLine = { id: hit.id, label: hit.label };
    } else {
      // No line or point under the cursor: create (or attach) the anchor point
      const { currentPointId, currentPointLabel } = addPoint(ctx);
      this.selectedPoint = { id: currentPointId, label: currentPointLabel };
    }

    const previewPoints: any[] = [];
    if (this.selectedPoint) {
      const previewPointt = elements.get(this.selectedPoint.id);
      if (previewPointt) previewPoints.push(previewPointt.params);
    }
    if (this.selectedLine) {
      const previewLine = elements.get(this.selectedLine.id);
      if (previewLine) {
        const { p1, p2, a, b, c } = previewLine.params;
        if (p1 && p2) {
          previewPoints.push(p1, p2);
        } else {
          previewPoints.push({ x: 0, y: -c / b }, { x: 1, y: (-c - a) / b });
        }
      }
    }
    useToolStore.getState().setPreview({ points: previewPoints });

    if (this.selectedPoint?.id && this.selectedLine?.id) {
      const anchor = this.selectedPoint;
      const line = this.selectedLine;
      const newLineLabel = actions.getNextAvailableLabel('LINE');

      actions.addElement({
        id: crypto.randomUUID(),
        label: newLineLabel,
        definition: `Perpendicular(${line.label}, ${anchor.label})`,
        type: 'LINE',
        color: '#0000ff',
        isVisible: true,
        parents: [anchor.id, line.id],
        children: [],
        params: undefined,
      });

      this.selectedPoint = null;
      this.selectedLine = null;
      useToolStore.getState().setPreview({ points: [] });
    }
  }

  onPointerMove(ctx: InteractionContext) {
    const { pos, hit } = getSmartPoint(ctx);

    useToolStore.getState().setPreview({ currentPoint: pos });

    document.body.style.cursor = hit ? 'pointer' : 'default';
  }
}
