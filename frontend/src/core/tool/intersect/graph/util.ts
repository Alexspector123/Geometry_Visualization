import { mainThreadEvaluators } from '@/core/solvers/mainThreadEngine';
import { Graph2DHitStrategy } from '@/features/plotting-tool/hit/2DHandler/strategy/Graph2DHitStrategy';
import { hitManager } from '@/features/plotting-tool/hit/HitTestManager';
import { ISegmentBuffer } from '@/interface/GraphGeometry';
import { IRoot, ISeed } from '../interface';
import { EPS } from '../util';

export const graphSegments = (graphId: string): ISegmentBuffer | undefined =>
  hitManager.getStrategy<Graph2DHitStrategy>('GRAPH')?.getIndex(graphId);

export const refineAgainstGraph = (seeds: ISeed[], graphId: string): IRoot[] => {
  const evaluator = mainThreadEvaluators.peek(graphId);
  if (!evaluator) return seeds; // fall back to chord accuracy

  return seeds.map((s) => {
    const [rx, ry] = evaluator.refine_near(s.x, s.y, undefined, Math.max(s.radius, EPS));
    return { x: rx, y: ry };
  });
};

export const refinePairAgainstGraph = (
  seeds: ISeed[],
  graphIdA: string,
  graphIdB: string,
): IRoot[] => {
  const evaluatorA = mainThreadEvaluators.peek(graphIdA);
  const evaluatorB = mainThreadEvaluators.peek(graphIdB);
  if (!evaluatorA || !evaluatorB) return seeds; // fall back to chord accuracy

  return seeds.map((s) => {
    const [rx, ry] = evaluatorA.refine_pair_near(
      evaluatorB,
      s.x,
      s.y,
      undefined,
      Math.max(s.radius, EPS),
    );
    return { x: rx, y: ry };
  });
};
