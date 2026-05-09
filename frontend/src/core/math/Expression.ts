import { GRAPH_COLORS } from '@/constants';
import { IGeoElement } from '@/interface';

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

export function buildExpression(raw: string, is3D: boolean): string {
  const expr = raw.replace(/\s+/g, '');

  if (expr.includes('=')) {
    const [lhs, rhs] = expr.split('=');
    const targetVar = is3D ? 'z' : 'y';

    const leftTarget = lhs.includes(targetVar);
    const rightTarget = rhs.includes(targetVar);

    if (leftTarget && !rightTarget) {
      return `(${rhs}) - (${lhs})`;
    }

    return `(${lhs}) - (${rhs})`;
  }
  if (is3D && !expr.includes('z')) {
    return `(z) - (${expr})`;
  }
  if (!is3D && !expr.includes('y') && expr.includes('x')) {
    return `(y) - (${expr})`;
  }
  return expr;
}
