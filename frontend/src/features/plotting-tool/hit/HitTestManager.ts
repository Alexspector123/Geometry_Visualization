import type { IViewportData } from '@/components/common/grid/Grid';
import { Dimension } from '@/interface/GeoElement';
import { IHitContext, IHitResult, IHitStrategy, IProjection } from '@/interface/HitTest';
import * as THREE from 'three';
import {
  Circle2DHitStrategy,
  Graph2DHitStrategy,
  Line2DHitStrategy,
  Point2DHitStrategy,
} from './2DHandler/strategy';
import { picker3D } from './3DHandler/Picker3D';
import {
  Circle3DHitStrategy,
  Graph3DHitStrategy,
  Line3DHitStrategy,
  Point3DHitStrategy,
} from './3DHandler/strategy';

// Find the nearest and priority candidate
const isBetterCandidate = (candidate: IHitResult, best: IHitResult): boolean =>
  candidate.priority !== best.priority
    ? candidate.priority < best.priority
    : candidate.distance < best.distance;

const typeKey = (type: string, dimension: Dimension) => `${type}:${dimension}`;

export class HitTestManager {
  private strategies: IHitStrategy[] = [];
  private typeMap: Map<string, IHitStrategy> = new Map();

  // hit() runs at frame rate and must not allocate per call
  private scratch: IHitResult[] = [];
  private queries = 0;
  private lastViewport: IViewportData | null = null;

  constructor(strategies: IHitStrategy[]) {
    this.strategies = [...strategies].sort((a, b) => a.priority - b.priority);
    for (const s of this.strategies) {
      s.supportedTypes.forEach((type) => this.typeMap.set(typeKey(type, s.dimension), s));
    }
  }

  sync(id: string, element: any) {
    if (!element?.type) return;
    const dimension: Dimension = element.dimension ?? '2D';
    const strategy = this.typeMap.get(typeKey(element.type, dimension));
    if (!strategy) return;
    if (element.isVisible === false) {
      strategy.removeFromIndex(id);
    } else {
      strategy.updateIndex(id, element);
    }
  }

  unlink(id: string, type: string, dimension: Dimension = '2D') {
    const strategy = this.typeMap.get(typeKey(type, dimension));
    if (strategy) {
      strategy.removeFromIndex(id);
    }
  }

  // Typed escape hatch for callers that need strategy-specific reads
  getStrategy<T extends IHitStrategy>(type: string, dimension: Dimension = '2D'): T | undefined {
    return this.typeMap.get(typeKey(type, dimension)) as T | undefined;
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

  // Return the viewport used by the most recent hit test
  // project() uses the same viewport during dragging to keep coordinates consistent
  get viewport(): IViewportData | null {
    return this.lastViewport;
  }

  project(
    ownerId: string,
    ownerType: string,
    dimension: Dimension,
    x: number,
    y: number,
    z?: number,
    ray?: THREE.Ray,
  ): IProjection | null {
    return (
      this.typeMap
        .get(typeKey(ownerType, dimension))
        ?.project(ownerId, x, y, z, ray, this.lastViewport) ?? null
    );
  }

  refine(
    ownerId: string,
    ownerType: string,
    dimension: Dimension,
    x: number,
    y: number,
    z: number | null,
    radius: number,
  ): IProjection | null {
    return (
      this.typeMap.get(typeKey(ownerType, dimension))?.refine?.(ownerId, x, y, z, radius) ?? null
    );
  }

  /// Hit tests per second
  get queryCount(): number {
    return this.queries;
  }

  private collectInto(out: IHitResult[], ctx: IHitContext): IHitResult[] {
    out.length = 0;
    this.queries++;
    // One GPU id-pick readback per hit-test pass to share strategy
    picker3D.invalidate();
    this.lastViewport = ctx.viewport ?? null;
    const dimension: Dimension = ctx.is3D ? '3D' : '2D';
    for (const strategy of this.strategies) {
      if (strategy.dimension !== dimension) continue;
      strategy.collectCandidate(ctx, out);
    }
    return out;
  }
}

export const hitManager = new HitTestManager([
  new Point2DHitStrategy(),
  new Graph2DHitStrategy(),
  new Line2DHitStrategy(),
  new Circle2DHitStrategy(),
  new Graph3DHitStrategy(),
  new Point3DHitStrategy(),
  new Line3DHitStrategy(),
  new Circle3DHitStrategy(),
]);
