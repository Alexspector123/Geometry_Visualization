import type { LabelRef } from '../LabelPool';

const roundNum = (num: number) => Math.round(num * 1000000) / 1000000;

export const MAX_LABELS = 64;

export const makeLabelRef = (): LabelRef => ({
  groupRef: { current: null },
  textRef: { current: null },
});

type GridConfig = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  primaryStep: number;
};

type Edges = { left: number; right: number; bottom: number; top: number };

export function updateAxisNumbers(
  xPool: LabelRef[],
  yPool: LabelRef[],
  gridConfig: GridConfig,
  zoom: number,
  edges: Edges,
) {
  const { minX, maxX, minY, maxY, primaryStep } = gridConfig;

  const fontSize = 12 / zoom;
  const margin = 20 / zoom;

  const isOffBottom = 0 < edges.bottom + margin;
  const stickyY = Math.max(edges.bottom + margin, Math.min(edges.top - margin, 0));
  const xLabelAnchor = isOffBottom ? 'bottom' : 'top';
  const xLabelOffset = isOffBottom ? 5 / zoom : -5 / zoom;

  const isOffLeft = 0 < edges.left + margin;
  const stickyX = Math.max(edges.left + margin, Math.min(edges.right - margin, 0));
  const yLabelAnchor = isOffLeft ? 'left' : 'right';
  const yLabelOffset = isOffLeft ? 5 / zoom : -5 / zoom;

  const startX = Math.floor(minX / primaryStep) * primaryStep;
  const startY = Math.floor(minY / primaryStep) * primaryStep;

  let xIndex = 0;
  for (let x = startX; x <= maxX && xIndex < MAX_LABELS; x += primaryStep) {
    if (Math.abs(x) < primaryStep / 100) continue;
    if (x < edges.left || x > edges.right) continue;

    // Ensure the group and text is visibile in each x steps
    const { groupRef, textRef } = xPool[xIndex];
    const group = groupRef.current;
    if (group) {
      group.visible = true;
      group.position.set(x, stickyY + xLabelOffset, 0.01);
    }
    const text = textRef.current;
    if (text) {
      text.fontSize = fontSize;
      text.anchorX = 'center';
      text.anchorY = xLabelAnchor;
      if (text.text !== undefined) text.text = String(roundNum(x));
    }
    xIndex++;
  }
  for (; xIndex < MAX_LABELS; xIndex++) {
    const group = xPool[xIndex].groupRef.current;
    if (group) group.visible = false;
  }

  let yIndex = 0;
  for (let y = startY; y <= maxY && yIndex < MAX_LABELS; y += primaryStep) {
    if (Math.abs(y) < primaryStep / 100) continue;
    if (y < edges.bottom || y > edges.top) continue;

    const { groupRef, textRef } = yPool[yIndex];
    const group = groupRef.current;
    if (group) {
      group.visible = true;
      group.position.set(stickyX + yLabelOffset, y, 0.01);
    }
    const text = textRef.current;
    if (text) {
      text.fontSize = fontSize;
      text.anchorX = yLabelAnchor;
      text.anchorY = 'middle';
      if (text.text !== undefined) text.text = String(roundNum(y));
    }
    yIndex++;
  }
  for (; yIndex < MAX_LABELS; yIndex++) {
    const g = yPool[yIndex].groupRef.current;
    if (g) g.visible = false;
  }
}
