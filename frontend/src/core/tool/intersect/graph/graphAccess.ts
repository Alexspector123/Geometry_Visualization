import { mainThreadEvaluators } from '@/core/solvers/mainThreadEngine';
import { GraphHitStrategy } from '@/features/plotting-tool/hit/GraphHitStrategy';
import { hitManager } from '@/features/plotting-tool/hit/HitTestManager';
import { ISegmentBuffer } from '@/interface/GraphGeometry';
import { IRoot, ISeed } from '../interface';
import { EPS } from '../shared';

export const graphSegments = (graphId: string): ISegmentBuffer | undefined =>
  hitManager.getStrategy<GraphHitStrategy>('GRAPH')?.getIndex(graphId);

export const refineAgainstGraph = (seeds: ISeed[], graphId: string): IRoot[] => {
  const evaluator = mainThreadEvaluators.peek(graphId);
  if (!evaluator) return seeds; // fall back to chord accuracy

  return seeds.map((s) => {
    const [rx, ry] = evaluator.refine_near(s.x, s.y, Math.max(s.radius, EPS));
    return { x: rx, y: ry };
  });
};
