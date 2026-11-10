import { GRAPH_COLORS } from '@/constants';
import { Dimension, IGeoElement } from '@/interface';

export function createDefaultExpression(index: number, dimension: Dimension): IGeoElement {
  return {
    dimension,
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

export function buildExpression(raw: string, is3D: boolean): string {
  const expr = raw.replace(/\s+/g, '');

  if (expr.includes('=')) {
    const [lhs, rhs] = expr.split('=');
    return `(${lhs}) - (${rhs})`;
  }
  if (is3D) {
    return `(z) - (${expr})`;
  }
  if (!is3D && !expr.includes('y') && expr.includes('x')) {
    return `(y) - (${expr})`;
  }
  return expr;
}
