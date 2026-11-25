import { BaseTool, InteractionContext } from '@/interface/Tool';
import { useToolStore } from '@/stores';
import { getSmartPoint, setCursor } from '@/util';
import { addPoint } from '../addPoint';

export abstract class AnchoredLineTool extends BaseTool {
  protected abstract readonly constructorName: string;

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
      const { currentPointId, currentPointLabel } = addPoint(ctx);
      this.selectedPoint = { id: currentPointId, label: currentPointLabel };
    }

    useToolStore.getState().setPreview({ points: this.previewPoints(elements) });

    if (!this.selectedPoint || !this.selectedLine) return;

    const anchor = this.selectedPoint;
    const line = this.selectedLine;

    actions.addElement({
      id: crypto.randomUUID(),
      label: actions.getNextAvailableLabel('LINE'),
      definition: `${this.constructorName}(${line.label}, ${anchor.label})`,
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

  onPointerMove(ctx: InteractionContext) {
    const { pos, hit } = getSmartPoint(ctx);

    useToolStore.getState().setPreview({ currentPoint: pos });

    setCursor(hit ? 'pointer' : 'default');
  }

  onDeactivate() {
    this.selectedPoint = null;
    this.selectedLine = null;
  }

  private previewPoints(elements: InteractionContext['data']['elements']) {
    const points: any[] = [];

    const anchor = this.selectedPoint && elements.get(this.selectedPoint.id);
    if (anchor) points.push(anchor.params);

    const line = this.selectedLine && elements.get(this.selectedLine.id);
    if (!line) return points;

    const { p1, p2, a, b, c } = line.params;
    if (p1 && p2) {
      points.push(p1, p2);
    } else if (b !== 0) {
      points.push({ x: 0, y: -c / b }, { x: 1, y: (-c - a) / b });
    }
    return points;
  }
}
