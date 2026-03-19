import { BaseTool, InteractionContext } from '@/interface/Tool';
import { identifyHitTarget } from '@/util/geometry';

export class ParallelLineTool extends BaseTool {
  id = 'parallel';
  label = 'Parallel';
  private selectedPoints: { id: string; label: string }[] = [];

  onPointerDown(ctx: InteractionContext) {
    const { actions } = ctx;
    const hit = identifyHitTarget(ctx, 15);

    let currentPointId: string;
    let currentPointLabel: string;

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

    if (this.selectedPoints.find((p) => p.id === currentPointId)) return;

    this.selectedPoints.push({ id: currentPointId, label: currentPointLabel });

    if (this.selectedPoints.length === 2) {
      const [p1, p2] = this.selectedPoints;
      const newLineLabel = actions.getNextAvailableLabel('LINE');

      actions.addElement({
        id: crypto.randomUUID(),
        label: newLineLabel,
        definition: `Line(${p1.label}, ${p2.label})`,
        type: 'LINE',
        color: '#0000ff',
        isVisible: true,
        parents: [p1.id, p2.id],
        children: [],
        params: undefined,
      });

      this.selectedPoints = [];
    }
  }
}
