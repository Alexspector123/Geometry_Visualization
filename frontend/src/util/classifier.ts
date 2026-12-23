import { customMath } from '@/core/math/customMath';
import { MathNode, isArrayNode, isFunctionNode, isSymbolNode } from 'mathjs';

export type ElementType = 'POINT' | 'LINE' | 'GRAPH' | 'CIRCLE' | 'OTHER' | 'VARIABLE' | 'ARRAY';

const COORDINATES = new Set(['x', 'y', 'z']);

export const identifyElementType = (content: string): ElementType => {
  try {
    const node = customMath.parse(content);

    if (isFunctionNode(node)) {
      const funcName = (node as any).name;
      if (['Point', 'PointOn', 'Midpoint', 'Intersect'].includes(funcName)) return 'POINT';
      if (['Line', 'Segment', 'Ray', 'Vector', 'Parallel', 'Perpendicular'].includes(funcName))
        return 'LINE';
      if (['Circle'].includes(funcName)) return 'CIRCLE';
    }

    const symbols = node.filter((n: MathNode) => isSymbolNode(n));
    const hasFreeVariables = symbols.some((s: any) => COORDINATES.has(s.name));
    if (hasFreeVariables) return 'GRAPH';

    if (isArrayNode(node)) return 'ARRAY';

    return 'VARIABLE';
  } catch (e) {
    return 'OTHER';
  }
};
