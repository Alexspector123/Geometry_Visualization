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
        const half = node.size / 2;
        const x0 = node.x - half;
        const x1 = node.x + half;
        const y0 = node.y - half;
        const y1 = node.y + half;
        leaves.push({
          minX: Math.min(x0, x1),
          minY: Math.min(y0, y1),
          maxX: Math.max(x0, x1),
          maxY: Math.max(y0, y1),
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
      const root = quadtrees[cand.id];
      if (!root || !(root as any).compiledF) continue;
      const precise = subdivisionSolve((root as any).compiledF, cand.leaf, 15);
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
