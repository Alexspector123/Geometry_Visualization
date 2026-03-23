import { BaseTool, InteractionContext } from '@/interface/Tool';
import { hitManager } from '../hit/HitTestManager';

export class PerpendicularLineTool extends BaseTool {
  id = 'perpendicular';
  label = 'Perpendicular';
  private readonly THRESHOLD = 8;
  private selectedPoint: { id: string; label: string } | null = null;
  private selectedLine: { id: string; label: string } | null = null;

  onPointerDown(ctx: InteractionContext) {
    const { actions, data, point } = ctx;
    const { zoom, elements, quadtrees } = data;

    const hit = hitManager.hit({
      point: point,
      threshold: this.THRESHOLD / (zoom || 40),
      quadtrees: quadtrees,
      zoom: zoom || 40,
      elements: elements,
    });

    if (hit?.type === 'POINT') {
      this.selectedPoint = { id: hit.id, label: hit.label };
    } else if (hit?.type === 'LINE') {
      this.selectedLine = { id: hit.id, label: hit.label };
    } else {
      const newPointId = crypto.randomUUID();
      const newLabel = actions.getNextAvailableLabel('POINT');
      const finalPos = hit?.data
        ? { x: hit.data.x, y: hit.data.y, z: hit.data.z }
        : { x: point.x, y: point.y, z: point.z };

      const definition =
        hit && (hit.type === 'GRAPH' || hit.type === 'LINE')
          ? `PointOn(${hit.label})`
          : `Point(${finalPos.x.toFixed(2)}, ${finalPos.y.toFixed(2)})`;

      actions.addElement({
        id: newPointId,
        label: newLabel,
        definition: definition,
        type: 'POINT',
        color: '#ff0000',
        isVisible: true,
        params: { ...finalPos, z: 0 },
        parents: hit && (hit.type === 'GRAPH' || hit.type === 'LINE') ? [hit.id!] : [],
        children: [],
      });
      this.selectedPoint = { id: newPointId, label: newLabel };
    }

    if (this.selectedPoint && this.selectedLine) {
      const point = this.selectedPoint;
      const line = this.selectedLine;
      const newLineLabel = actions.getNextAvailableLabel('LINE');

      actions.addElement({
        id: crypto.randomUUID(),
        label: newLineLabel,
        definition: `Perpendicular(${line.label},${point.label})`,
        type: 'LINE',
        color: '#0000ff',
        isVisible: true,
        parents: [point.id, line.id],
        children: [],
        params: undefined,
      });

      this.selectedPoint = {
        id: '',
        label: '',
      };
      this.selectedLine = {
        id: '',
        label: '',
      };
    }
  }
}
