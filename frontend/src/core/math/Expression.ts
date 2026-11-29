import { GRAPH_COLORS } from '@/constants';
import { IGeoElement } from '@/interface';
import { isSymbolNode, MathNode } from 'mathjs';
import { customMath } from './customMath';

export function createDefaultExpression(index: number): IGeoElement {
  return {
    id: crypto.randomUUID(),
    label: '',
    definition: '',
    color: GRAPH_COLORS[index % GRAPH_COLORS.length],
    isVisible: true,
    type: 'GRAPH',
    params: null,
    parents: [],
    children: [],
  };
}

// Follow implicit format
export function buildExpression(expression: string, isImplicit: boolean, is3D: boolean): string {
  const expr = expression?.trim();
  if (!expr || isImplicit) return expr ?? '';

  const dependent = is3D ? 'z' : 'y';
  let parsedExpression = null;

  try {
    const node = customMath.parse(expression);
    parsedExpression =
      node.filter((n: MathNode) => isSymbolNode(n) && n.name === dependent).length > 0;
  } catch {
    parsedExpression = expression.includes(dependent);
  }

  return parsedExpression ? expr : `(${dependent}) - (${expr})`;
}
