import { getCompiled } from '@/core/solvers/compiledCache';
import { IHitContext, IHitResult, IHitStrategy } from '@/interface/HitTest';
import { subdivisionSolve } from '@/util/geometry';
import RBush from 'rbush';

export class GraphHitStrategy implements IHitStrategy {
  priority = 5;
  readonly supportedTypes = ['GRAPH'];
  private tree = new RBush<any>();

  updateIndex(equationId: string, data: any) {
    const root = data.root;
    if (!root) return;
    const all = this.tree.all();
    all.filter((item) => item.id === equationId).forEach((item) => this.tree.remove(item));

    const leaves: any[] = [];
    const collect = (node: any) => {
      const isLeaf = !node.children || node.children.length === 0;
      if (isLeaf) {
        leaves.push({
          minX: node.x,
          minY: node.x + node.size,
          maxX: node.y,
          maxY: node.y + node.size,
          id: equationId,
          leaf: node,
        });
      } else if (node.children) {
        node.children.forEach(collect);
      }
    };
    collect(root);
    if (leaves.length > 0) {
      this.tree.load(leaves);
    }
  }

  removeFromIndex(id: string) {
    const all = this.tree.all();
    all.filter((item) => item.id === id).forEach((item) => this.tree.remove(item));
  }

  hit(ctx: IHitContext): IHitResult | null {
    const { point, threshold, quadtrees, elements } = ctx;
    const searchArea = {
      minX: point.x - threshold,
      minY: point.y - threshold,
      maxX: point.x + threshold,
      maxY: point.y + threshold,
    };
    const candidates = this.tree.search(searchArea);
    for (const cand of candidates) {
      // The worker returns plain tree data, so the evaluator comes from the main-thread cache.
      const compiledF = getCompiled(cand.id);
      if (!quadtrees[cand.id] || !compiledF) continue;
      const precise = subdivisionSolve(compiledF, cand.leaf, 15);
      const dist = Math.hypot(point.x - precise.x, point.y - precise.y);

      if (dist < threshold) {
        const element = elements.get(cand.id);
        return {
          type: 'GRAPH',
          id: cand.id,
          priority: this.priority,
          data: precise,
          label: element?.label || '',
        };
      }
    }
    return null;
  }
}
