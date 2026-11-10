import { BaseTool, InteractionContext } from '@/interface/Tool';

export class MidpointTool extends BaseTool {
  id = 'midpoint';
  label = 'Midpoint';
  private selectedPoints: { id: string; label: string }[] = [];

  onPointerDown(ctx: InteractionContext) {
    const { actions, hit } = ctx;

    if (hit?.type !== 'POINT') return;
    if (this.selectedPoints.find((p) => p.id === hit.id)) return;

    this.selectedPoints.push({ id: hit.id, label: hit.label });

    if (this.selectedPoints.length === 2) {
      const [p1, p2] = this.selectedPoints;
      const newLabel = actions.getNextAvailableLabel('POINT');

      actions.addElement({
        id: crypto.randomUUID(),
        label: newLabel,
        definition: `Midpoint(${p1.label}, ${p2.label})`,
        type: 'POINT',
        color: '#00ff00',
        isVisible: true,
        parents: [p1.id, p2.id],
        children: [],
        params: undefined,
      });

      this.selectedPoints = [];
    }
  }

  onPointerMove(ctx: InteractionContext) {
    document.body.style.cursor = ctx.hit?.type === 'POINT' ? 'pointer' : 'default';
  }
}
