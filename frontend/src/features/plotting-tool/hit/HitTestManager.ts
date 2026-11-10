import { IHitContext, IHitResult, IHitStrategy } from '@/interface/HitTest';
import { CircleHitStrategy } from './CircleHitStrategy';
import { GraphHitStrategy } from './GraphHitStrategy';
import { LineHitStrategy } from './LineHitStrategy';
import { PointHitStrategy } from './PointHitStrategy';

export class HitTestManager {
  private strategies: IHitStrategy[] = [];
  private typeMap: Map<string, IHitStrategy> = new Map();

  constructor(strategies: IHitStrategy[]) {
    this.strategies = [...strategies].sort((a, b) => a.priority - b.priority);
    for (const s of this.strategies) {
      s.supportedTypes.forEach((type) => this.typeMap.set(type, s));
    }
  }
  sync(id: string, element: any) {
    if (!element?.type) return;
    const strategy = this.typeMap.get(element.type);
    if (!strategy) return;
    if (element.isVisible === false) {
      strategy.removeFromIndex(id);
    } else {
      strategy.updateIndex(id, element);
    }
  }

  unlink(id: string, type: string) {
    const strategy = this.typeMap.get(type);
    if (strategy) {
      strategy.removeFromIndex(id);
    }
  }

  hit(ctx: IHitContext): IHitResult | null {
    for (const strategy of this.strategies) {
      const result = strategy.hit(ctx);
      if (result) return result;
    }
    return null;
  }
}

export const hitManager = new HitTestManager([
  new PointHitStrategy(),
  new GraphHitStrategy(),
  new LineHitStrategy(),
  new CircleHitStrategy(),
]);
