import { solveIntersection } from '@/core/tool/intersect/main';
import { IHitResult } from '@/interface/HitTest';
import { BaseTool, InteractionContext, PreviewElement } from '@/interface/Tool';
import { setCursor } from '@/util';

const INTERSECTABLE_TYPES = new Set(['LINE', 'CIRCLE', 'GRAPH']);

export class IntersectTool extends BaseTool {
  id = 'intersect';
  label = 'Intersect';
  private selected: IHitResult[] = [];

  hint() {
    return this.selected.length === 0 ? 'Click the first object' : 'Click the second object';
  }

  onPointerDown(ctx: InteractionContext) {
    const { hitAll, actions, data } = ctx;

    const candidate = hitAll().find(
      (h) => INTERSECTABLE_TYPES.has(h.type) && !this.selected.some((s) => s.id === h.id),
    );
    if (!candidate) return;

    this.selected.push(candidate);
    if (this.selected.length < 2) return;

    const [candidateA, candidateB] = this.selected;
    this.selected = [];

    const elementA = data.elements.get(candidateA.id);
    const elementB = data.elements.get(candidateB.id);
    if (!elementA || !elementB) return;

    const rootCount = solveIntersection(elementA, elementB).length;

    for (let i = 0; i < rootCount; i++) {
      actions.addElement({
        id: crypto.randomUUID(),
        label: actions.getNextAvailableLabel('POINT'),
        definition: `Intersect(${elementA.label}, ${elementB.label}, ${i})`,
        type: 'POINT',
        color: '',
        colorRole: 'intersection',
        isVisible: true,
        parents: [elementA.id, elementB.id],
        children: [],
        params: undefined,
      });
    }
  }

  onPointerMove(ctx: InteractionContext): void {
    setCursor(ctx.hit && INTERSECTABLE_TYPES.has(ctx.hit.type) ? 'pointer' : 'default');
  }

  onDeactivate() {
    this.selected = [];
  }

  getPreview(ctx: InteractionContext): PreviewElement | null {
    return null;
  }
}
