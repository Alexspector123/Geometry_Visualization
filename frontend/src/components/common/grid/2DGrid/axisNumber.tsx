import { Text } from '@react-three/drei';

const roundNum = (num: number) => Math.round(num * 1000000) / 1000000;

type GridConfig = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  primaryStep: number;
};

type Edges = { left: number; right: number; bottom: number; top: number };

export const getAxisNumbers = (
  gridConfig: GridConfig,
  zoom: number,
  edges: Edges,
  labelColor: string,
) => {
  const items = [];
  const { minX, maxX, minY, maxY, primaryStep } = gridConfig;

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

  for (let x = startX; x <= maxX; x += primaryStep) {
    if (Math.abs(x) < primaryStep / 100) continue;
    if (x < edges.left || x > edges.right) continue;

    items.push(
      <Text
        key={`x-${x}`}
        position={[x, stickyY + xLabelOffset, 0.01]}
        color={labelColor}
        fontSize={12 / zoom}
        anchorY={xLabelAnchor}
      >
        {roundNum(x)}
      </Text>,
    );
  }
  for (let y = startY; y <= maxY; y += primaryStep) {
    if (Math.abs(y) < primaryStep / 100) continue;
    if (y < edges.bottom || y > edges.top) continue;

    items.push(
      <Text
        key={`y-${y}`}
        position={[stickyX + yLabelOffset, y, 0.01]}
        color={labelColor}
        fontSize={12 / zoom}
        anchorX={yLabelAnchor}
        anchorY='middle'
      >
        {roundNum(y)}
      </Text>,
    );
  }

  return items;
};
