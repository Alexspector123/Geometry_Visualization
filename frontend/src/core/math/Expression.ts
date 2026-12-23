import { COLOUR_MODE_PALETTES } from '@/constants';
import { Dimension, IGeoElement } from '@/interface';
import { useCanvasStore } from '@/stores/canvasStore';
import { isSymbolNode, MathNode } from 'mathjs';
import { customMath } from './customMath';

export function createDefaultExpression(index: number, dimension: Dimension): IGeoElement {
  const palette = COLOUR_MODE_PALETTES[useCanvasStore.getState().colourMode];
  return {
    dimension,
    id: crypto.randomUUID(),
    label: '',
    definition: '',
    color: palette[index % palette.length],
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
