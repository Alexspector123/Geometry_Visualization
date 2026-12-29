import { PALETTE_SIZE, paletteFor } from '@/constants';
import { Dimension, IGeoElement } from '@/interface';
import { useCanvasStore } from '@/stores/canvasStore';
import { isSymbolNode, MathNode } from 'mathjs';
import { customMath } from './customMath';

export function createDefaultExpression(index: number, dimension: Dimension): IGeoElement {
  const palette = paletteFor(useCanvasStore.getState().colourMode);
  const colorIndex = index % PALETTE_SIZE;
  return {
    dimension,
    id: crypto.randomUUID(),
    label: '',
    definition: '',
    color: palette[colorIndex],
    colorIndex,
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
