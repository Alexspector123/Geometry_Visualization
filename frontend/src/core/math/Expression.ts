import { COLOUR_MODE_PALETTES } from '@/constants';
import { Dimension, IGeoElement } from '@/interface';
import { useCanvasStore } from '@/stores/canvasStore';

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
