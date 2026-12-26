import { customMath } from '@/core/math/customMath';
import { solveIntersection } from '@/core/tool/intersect/main';
import { Dimension, IGeoElement, subType } from '@/interface/GeoElement';
import { ElementType } from '@/util';
import { identifyElementType } from './classifier';
import { circlePlaneFromPoints } from './geometry';
import { normalizeToZeroForm, parseDefinition } from './labelHandler';

interface EvaluationResult {
  label?: string;
  definition: string;
  isImplicit: boolean;
  type: ElementType;
  subType?: subType;
  params: any;
  parentIds: string[];
  expression?: string;
  error: string | null;
}

const emptyResult = (parsed: { label?: string; isImplicit: boolean }): EvaluationResult => ({
  label: parsed.label,
  definition: '',
  isImplicit: parsed.isImplicit,
  type: 'OTHER',
  params: null,
  parentIds: [],
  error: null,
});

export const evaluateGeoExpression = (
  definition: string,
  elementsMap: Map<string, IGeoElement>,
  previousParams?: any,
  dimension?: Dimension,
  commit = true,
): EvaluationResult => {
  const parsed = parseDefinition(definition);
  const { content } = parsed;

  if (!content) return emptyResult(parsed);

  const type = identifyElementType(normalizeToZeroForm(content));

  try {
    if (type === 'GRAPH') {
      const expression = normalizeToZeroForm(content, dimension);
      return {
        label: parsed.label,
        definition: content,
        isImplicit: true,
        type: 'GRAPH',
        params: customMath.parse(expression),
        parentIds: [],
        expression,
        error: null,
      };
    }

    const node = customMath.parse(content);

    const parentIds: string[] = [];
    const labelToIdMap = new Map<string, string>();

    elementsMap.forEach((el) => {
      if (el.label) labelToIdMap.set(el.label, el.id);
    });

    const walk = (n: any): any => {
      if (n.isSymbolNode) {
        const id = labelToIdMap.get(n.name);
        if (id) {
          parentIds.push(id);
          return elementsMap.get(id)?.params;
        }
        return n.name;
      }

      if (n.isFunctionNode) {
        const args = n.args.map((arg: any) => walk(arg));
        const funcName = n.name;

        switch (funcName) {
          case 'Point':
            return { type: 'POINT', x: args[0], y: args[1], z: args[2] ?? 0 };
          case 'Midpoint':
            return {
              type: 'POINT',
              x: (args[0].x + args[1].x) / 2,
              y: (args[0].y + args[1].y) / 2,
              z: 0,
            };
          case 'Intersect': {
            const idNode1 = n.args[0];
            const idNode2 = n.args[1];
            if (!idNode1?.isSymbolNode || !idNode2?.isSymbolNode) {
              throw new Error('Intersect requires two named objects.');
            }

            const id1 = labelToIdMap.get(idNode1.name);
            const id2 = labelToIdMap.get(idNode2.name);
            const el1 = id1 ? elementsMap.get(id1) : undefined;
            const el2 = id2 ? elementsMap.get(id2) : undefined;
            if (!el1?.params || !el2?.params) throw new Error('Cannot find Intersect point.');

            parentIds.push(el1.id, el2.id);

            const roots = solveIntersection(el1, el2, { commit });
            if (roots.length === 0) throw new Error('No intersection at that index.');

            const root =
              previousParams?.x !== undefined && previousParams?.y !== undefined
                ? roots.reduce((best, r) =>
                    (r.x - previousParams.x) ** 2 + (r.y - previousParams.y) ** 2 <
                    (best.x - previousParams.x) ** 2 + (best.y - previousParams.y) ** 2
                      ? r
                      : best,
                  )
                : roots[Number.isFinite(args[2]) ? Math.trunc(args[2]) : 0];

            if (!root) throw new Error('No intersection at that index.');

            return { type: 'POINT', x: root.x, y: root.y, z: 0 };
          }
          case 'PointOn': {
            const x = args[1];
            const y = args[2];
            const z = args[3] ?? 0;
            if (!Number.isFinite(x) || !Number.isFinite(y)) {
              throw new Error('PointOn requires coordinates.');
            }
            return { type: 'POINT', x, y, z };
          }
          case 'Circle': {
            const center = args[0];
            const rim = args[1];
            if (!center || !rim) throw new Error('Invalid Parameter Circle.');

            const { radius, normalAxis } = circlePlaneFromPoints(center, rim);
            return {
              type: 'CIRCLE',
              center: { x: center.x, y: center.y, z: center.z ?? 0 },
              radius,
              normalAxis,
            };
          }
          case 'Line':
          case 'Segment':
          case 'Vector':
          case 'Ray':
            return computeLineParams(args[0], args[1], funcName.toUpperCase());
          case 'Parallel': {
            const line = args[0];
            const point = args[1];
            if (!line || !point || line.a === undefined)
              throw new Error('Invalid Parameter Parallel.');
            const newC = -(line.a * point.x + line.b * point.y);
            return { type: 'LINE', a: line.a, b: line.b, c: newC, isInfinite: true };
          }
          case 'Perpendicular': {
            const line = args[0];
            const point = args[1];
            if (!line || !point || line.a === undefined)
              throw new Error('Invalid Parameter Perpendicular.');

            const newA = -line.b;
            const newB = line.a;
            const newC = -(newA * point.x + newB * point.y);
            return { type: 'LINE', a: newA, b: newB, c: newC, isInfinite: true };
          }
          default:
            return null;
        }
      }

      return n.evaluate();
    };

    return {
      label: parsed.label,
      definition: content,
      isImplicit: parsed.isImplicit,
      type,
      subType: getSubType(content),
      params: walk(node),
      parentIds: Array.from(new Set(parentIds)),
      error: null,
    };
  } catch (error: any) {
    return {
      label: parsed.label,
      definition: content,
      isImplicit: parsed.isImplicit,
      type,
      params: null,
      parentIds: [],
      error: error?.message ?? 'Cannot parse expression',
    };
  }
};

const computeLineParams = (p1: any, p2: any, cmd: string) => {
  if (!p1 || !p2) return null;
  const a = p1.y - p2.y;
  const b = p2.x - p1.x;
  const c = p1.x * p2.y - p2.x * p1.y;
  return {
    a,
    b,
    c,
    p1,
    p2,
    isInfinite: cmd === 'LINE' || cmd === 'RAY',
    subType: cmd === 'LINE' ? undefined : cmd,
  };
};

const getSubType = (content: string): any => {
  if (content.startsWith('Vector')) return 'VECTOR';
  if (content.startsWith('Ray')) return 'RAY';
  if (content.startsWith('Parallel')) return 'PARALLEL';
  return undefined;
};
