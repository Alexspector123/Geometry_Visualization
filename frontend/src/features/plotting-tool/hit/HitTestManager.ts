import { IHitContext, IHitResult, IHitStrategy, IProjection } from '@/interface/HitTest';
import { CircleHitStrategy } from './CircleHitStrategy';
import { GraphHitStrategy } from './GraphHitStrategy';
import { LineHitStrategy } from './LineHitStrategy';
import { PointHitStrategy } from './PointHitStrategy';

// Find the nearest and priority candidate
const isBetterCandidate = (candidate: IHitResult, best: IHitResult): boolean =>
  candidate.priority !== best.priority
    ? candidate.priority < best.priority
    : candidate.distance < best.distance;

export class HitTestManager {
  private strategies: IHitStrategy[] = [];
  private typeMap: Map<string, IHitStrategy> = new Map();

  // hit() runs at frame rate and must not allocate per call
  private scratch: IHitResult[] = [];
  private queries = 0;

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

  // Typed escape hatch for callers that need strategy-specific reads
  getStrategy<T extends IHitStrategy>(type: string): T | undefined {
    return this.typeMap.get(type) as T | undefined;
  }

  hit(ctx: IHitContext): IHitResult | null {
    const candidates = this.collectInto(this.scratch, ctx);

    let best: IHitResult | null = null;
    for (const candidate of candidates) {
      if (!best || isBetterCandidate(candidate, best)) best = candidate;
    }
    return best;
  }

  hitAll(ctx: IHitContext): IHitResult[] {
    const candidates = this.collectInto([], ctx);
    return candidates.sort((a, b) => (isBetterCandidate(a, b) ? -1 : 1));
  }

  // Closest position on one named owner
  project(ownerId: string, ownerType: string, x: number, y: number): IProjection | null {
    return this.typeMap.get(ownerType)?.project(ownerId, x, y) ?? null;
  }

  refine(
    ownerId: string,
    ownerType: string,
    x: number,
    y: number,
    radius: number,
  ): IProjection | null {
    return this.typeMap.get(ownerType)?.refine?.(ownerId, x, y, radius) ?? null;
  }

  /// Hit tests per second
  get queryCount(): number {
    return this.queries;
  }

  private collectInto(out: IHitResult[], ctx: IHitContext): IHitResult[] {
    out.length = 0;
    this.queries++;
    for (const strategy of this.strategies) {
      strategy.collectCandidate(ctx, out);
    }
    return out;
  }
}

export const hitManager = new HitTestManager([
  new PointHitStrategy(),
  new GraphHitStrategy(),
  new LineHitStrategy(),
  new CircleHitStrategy(),
]);
