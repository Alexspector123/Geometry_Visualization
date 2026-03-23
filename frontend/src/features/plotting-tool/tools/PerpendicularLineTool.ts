import { BaseTool, InteractionContext } from '@/interface/Tool';
import { identifyHitTarget } from '@/util/geometry';

export class PerpendicularLineTool extends BaseTool {
  id = 'perpendicular';
  label = 'Perpendicular';
  private selectedPoints: { id: string; label: string } = {
    id: '',
    label: '',
  };
  private selectedLine: { id: string; label: string } = {
    id: '',
    label: '',
  };

  onPointerDown(ctx: InteractionContext) {
    const { actions } = ctx;
    const hit = identifyHitTarget(ctx, 15);

    let currentPointId: string;
    let currentPointLabel: string;
    let currentLineId: string;
    let currentLineLabel: string;

    if (hit.type === 'POINT') {
      currentPointId = hit.id!;
      currentPointLabel = hit.label!;
    } else {
      currentPointId = crypto.randomUUID();
      currentPointLabel = actions.getNextAvailableLabel('POINT');

      const definition =
        hit.type === 'GRAPH' || hit.type === 'LINE'
          ? `PointOn(${hit.label})`
          : `Point(${hit.x.toFixed(2)}, ${hit.y.toFixed(2)})`;

      actions.addElement({
        id: currentPointId,
        label: currentPointLabel,
        definition: definition,
        type: 'POINT',
        color: '#ff0000',
        isVisible: true,
        params: { x: hit.x, y: hit.y, z: 0 },
        parents: hit.type === 'GRAPH' || hit.type === 'LINE' ? [hit.id!] : [],
        children: [],
      });
    }

    if (hit.type === 'LINE') {
      currentLineId = hit.id!;
      currentLineLabel = hit.label!;
    } else {
      throw new Error('The Line must to defined first');
    }

    if (this.selectedPoints.id === currentPointId) return;

    this.selectedPoints.id = currentPointId;
    this.selectedPoints.label = currentPointLabel;
    this.selectedLine.id = currentLineId;
    this.selectedLine.label = currentLineLabel;

    if (this.selectedPoints && this.selectedLine) {
      const point = this.selectedPoints;
      const line = this.selectedLine;
      const newLineLabel = actions.getNextAvailableLabel('LINE');

      actions.addElement({
        id: crypto.randomUUID(),
        label: newLineLabel,
        definition: `Perpendicular(Point(${point.label}), Line(${line.label}))`,
        type: 'LINE',
        color: '#0000ff',
        isVisible: true,
        parents: [point.id, line.id],
        children: [],
        params: undefined,
      });

      this.selectedPoints = {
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
