import { BaseTool, InteractionContext } from '@/interface/Tool';
import { setCursor } from '@/util';

export class MidpointTool extends BaseTool {
  id = 'midpoint';
  label = 'Midpoint';
  private selectedPoints: { id: string; label: string }[] = [];

  hint() {
    return this.selectedPoints.length === 0 ? 'Click the first point' : 'Click the second point';
  }

  onPointerDown(ctx: InteractionContext) {
    const { actions, hit } = ctx;

    if (hit?.type !== 'POINT') return;
    if (this.selectedPoints.find((p) => p.id === hit.id)) return;

    this.selectedPoints.push({ id: hit.id, label: hit.label });

    if (this.selectedPoints.length === 2) {
      const [p1, p2] = this.selectedPoints;

      actions.addElement({
        id: crypto.randomUUID(),
        label: actions.getNextAvailableLabel('POINT'),
        definition: `Midpoint(${p1.label}, ${p2.label})`,
        type: 'POINT',
        color: '',
        colorRole: 'derivedPoint',
        isVisible: true,
        parents: [p1.id, p2.id],
        children: [],
        params: undefined,
      });

      this.selectedPoints = [];
    }
  }

  onPointerMove(ctx: InteractionContext) {
    setCursor(ctx.hit?.type === 'POINT' ? 'pointer' : 'default');
  }
}
