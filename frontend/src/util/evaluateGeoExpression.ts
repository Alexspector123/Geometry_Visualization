import { customMath } from '@/core/math/customMath';
import { IGeoElement, subType } from '@/interface/GeoElement';
import { ElementType } from '@/util';
import { identifyElementType } from './classifier';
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
): EvaluationResult => {
  const parsed = parseDefinition(definition);
  const { content } = parsed;

  if (!content) return emptyResult(parsed);

  const expression = normalizeToZeroForm(content);
  const type = identifyElementType(expression);

  try {
    if (type === 'GRAPH') {
      return {
        label: parsed.label,
        definition: content,
        isImplicit: parsed.isImplicit,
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
            return { type: 'POINT', x: args[0], y: args[1], z: 0 };
          case 'Midpoint':
            return {
              type: 'POINT',
              x: (args[0].x + args[1].x) / 2,
              y: (args[0].y + args[1].y) / 2,
              z: 0,
            };
          case 'Intersect': {
            const obj1 = args[0];
            const obj2 = args[1];
            if (!obj1 || !obj2) throw new Error('Cannot find Intersect point.');

            if (obj1.a !== undefined && obj2.a !== undefined) {
              const det = obj1.a * obj2.b - obj2.a * obj1.b;

              if (Math.abs(det) < 0.000001) {
                throw new Error('2 parallel lines or the same');
              }
              const x = (obj1.b * obj2.c - obj2.b * obj1.c) / det;
              const y = (obj2.a * obj1.c - obj1.a * obj2.c) / det;
              return { type: 'POINT', x, y, z: 0 };
            }
            throw new Error('Only support for 2 lines.');
          }
          case 'PointOn': {
            const x = args[1];
            const y = args[2];
            if (!Number.isFinite(x) || !Number.isFinite(y)) {
              throw new Error('PointOn requires coordinates.');
            }
            return { type: 'POINT', x, y, z: 0 };
          }
          case 'Circle': {
            const center = args[0];
            const rim = args[1];
            if (!center || !rim) throw new Error('Invalid Parameter Circle.');

            return {
              type: 'CIRCLE',
              center: { x: center.x, y: center.y, z: 0 },
              radius: Math.hypot(rim.x - center.x, rim.y - center.y),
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
