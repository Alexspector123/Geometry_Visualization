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
