import { projectPointToElement } from '@/features/plotting-tool/snapToObject/projectPoint';
import { IGeoElement, subType } from '@/interface/GeoElement';
import { ElementType } from '@/util';
import { identifyElementType } from './classifier';
import { parseDefinition } from './labelHandler';
import { customMath } from './math';

export interface IEvaluationResult {
  type: ElementType;
  subType?: subType;
  params: any;
  parentIds: string[];
}

export const evaluateGeoExpression = (
  rawInput: string,
  elementsMap: Map<string, IGeoElement>,
  getNextAvailableLabel: (type: ElementType) => string,
  preferredPos?: { x: number; y: number; z: number },
): IEvaluationResult | any => {
  try {
    const parsed = parseDefinition(rawInput);
    let { label, content, isImplicit } = parsed;

    const type = identifyElementType(content);
    const finalLabel = label || getNextAvailableLabel(type);

    // AST Parsing
    const node = validateAndParseAST(content);
    if (!node) return null;

    // Avoid Graph
    if (type === 'GRAPH') {
      return {
        label: finalLabel,
        definition: content,
        isImplicit: isImplicit,
        type: 'GRAPH',
        params: node,
        parentIds: [],
        error: null,
      };
    }

    const parentIds: string[] = [];
    const labelToIdMap = new Map<string, string>();

    elementsMap.forEach((el) => {
      if (el.label) labelToIdMap.set(el.label, el.id);
    });

    const walk = (n: any): any => {
      if (n.isParenthesisNode) {
        return walk(n.content);
      }
      if (n.isArrayNode) {
        return n.items.map((item: any) => walk(item));
      }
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
            if (args.length == 2 && typeof args[0] === 'number')
              return { x: args[0], y: args[1], z: 0 };
            else if (args.length == 1 && typeof args[0] === 'object') {
              const parentParams = args[0];
              const parentLabel = n.args[0].name;

              const pos = preferredPos
                ? projectPointToElement({ ...preferredPos, z: 0 }, parentParams)
                : calculateInitialPosition(parentParams);

              return {
                x: pos.x,
                y: pos.y,
                z: 0,
                attachedTo: parentLabel,
              };
            }
          case 'Midpoint':
            return {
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
              return { x, y, z: 0 };
            }
            throw new Error('Only support for 2 lines.');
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
            return { a: line.a, b: line.b, c: newC, isInfinite: true };
          }
          case 'Perpendicular': {
            const line = args[0];
            const point = args[1];
            if (!line || !point || line.a === undefined)
              throw new Error('Invalid Parameter Perpendicular.');

            const newA = -line.b;
            const newB = line.a;
            const newC = -(newA * point.x + newB * point.y);
            return { a: newA, b: newB, c: newC, isInfinite: true };
          }
          case 'Circle': {
            const center = args[0];
            const point = args[1];
            if (!center || !point) throw new Error('Invalid Circle parameters.');
            const radius = Math.hypot(point.x - center.x, point.y - center.y);

            return {
              center: { x: center.x, y: center.y, z: 0 },
              radius: radius,
            };
          }
          default:
            return null;
        }
      }

      try {
        return n.evaluate();
      } catch (error) {
        return n;
      }
    };

    const params = walk(node);

    return {
      label: finalLabel,
      definition: content,
      type: type,
      subType: getSubType(content),
      params: params,
      parentIds: Array.from(new Set(parentIds)),
    };
  } catch (error) {
    console.error('Error in parsing AST', error);
    return null;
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

export const calculateInitialPosition = (parentParams: any) => {
  const { type, center, radius, p1, a, b, c } = parentParams;

  switch (type) {
    case 'CIRCLE':
      return { x: center.x + radius, y: center.y, z: 0 };

    case 'LINE':
      if (p1) return { x: p1.x, y: p1.y, z: 0 };

      if (Math.abs(b) > 0.0001) {
        return { x: 0, y: -c / b, z: 0 };
      }
      return { x: -c / a, y: 0, z: 0 };

    default:
      return { x: 0, y: 0, z: 0 };
  }
};

export const validateAndParseAST = (content: string) => {
  try {
    const node = customMath.parse(content);
    return node;
  } catch (e: any) {
    console.error(`Error in parsing expression ${e.message}`);
    return null;
  }
};
