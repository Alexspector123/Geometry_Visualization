import { intersectCircleCircle, intersectCircleGraph } from './circle';
import { dedupeNear } from './dedupe';
import {
  graphSegments,
  intersectGraphGraph,
  refineAgainstGraph,
  refinePairAgainstGraph,
} from './graph';
import { IRoot } from './interface';
import { intersectLineCircle, intersectLineGraph, intersectLineLine } from './line';
import { byXThenY } from './shared';

export interface ISolveOptions {
  commit?: boolean;
  dedupeTolerance?: number;
}

// Returns roots sorted lexicographically by (x, then y)
export const solveIntersection = (
  elementA: any,
  elementB: any,
  opts: ISolveOptions = {},
): IRoot[] => {
  const { commit = true, dedupeTolerance } = opts;
  const elementTypeA = elementA.type;
  const elementTypeB = elementB.type;

  if (elementTypeA === 'GRAPH' || elementTypeB === 'GRAPH') {
    if (elementTypeA === 'GRAPH' && elementTypeB === 'GRAPH') {
      const segA = graphSegments(elementA.id);
      const segB = graphSegments(elementB.id);
      if (!segA || !segB) return [];
      const seeds = intersectGraphGraph(segA, segB);
      const roots = commit ? refinePairAgainstGraph(seeds, elementA.id, elementB.id) : seeds;
      return dedupeNear(roots, dedupeTolerance).sort(byXThenY);
    }

    const graphEl = elementTypeA === 'GRAPH' ? elementA : elementB;
    const otherEl = elementTypeA === 'GRAPH' ? elementB : elementA;
    const segments = graphSegments(graphEl.id);
    if (!segments) return [];

    const seeds =
      otherEl.type === 'CIRCLE'
        ? intersectCircleGraph(segments, otherEl.params)
        : intersectLineGraph(segments, otherEl.params);

    return dedupeNear(refineAgainstGraph(seeds, graphEl.id), dedupeTolerance).sort(byXThenY);
  }

  if (elementTypeA === 'CIRCLE' && elementTypeB === 'CIRCLE')
    return intersectCircleCircle(elementA.params, elementB.params);
  if (elementTypeA === 'CIRCLE') return intersectLineCircle(elementB.params, elementA.params);
  if (elementTypeB === 'CIRCLE') return intersectLineCircle(elementA.params, elementB.params);

  return intersectLineLine(elementA.params, elementB.params);
};
