import { GRAPH_COLORS } from '@/constants/Color';
import { Expression } from '@/interface/Expression';

export function createDefaultExpression(index: number): Expression {
  return {
    id: crypto.randomUUID(),
    name: '',
    text: '',
    color: GRAPH_COLORS[index % GRAPH_COLORS.length],
    visible: true,
    type: 'function',
  };
}

export function buildExpression(raw: string, is3D: boolean): string {
  const expr = raw.replace(/\s+/g, '');

  if (expr.includes('=')) {
    const [lhs, rhs] = expr.split('=');
    return `(${lhs}) - (${rhs})`;
  }
  if (!is3D && !expr.includes('y') && expr.includes('x')) {
    return `(y) - (${expr})`;
  }
  return expr;
}
