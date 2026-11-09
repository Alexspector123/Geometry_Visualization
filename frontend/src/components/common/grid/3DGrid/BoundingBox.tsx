import { Billboard, Segment, Segments, Text } from '@react-three/drei';
import { useMemo } from 'react';
import { BOX_HALF } from './Grid3D.utils';

const BOX_CORNERS: [number, number, number][] = [
  [-BOX_HALF, -BOX_HALF, -BOX_HALF],
  [BOX_HALF, -BOX_HALF, -BOX_HALF],
  [BOX_HALF, BOX_HALF, -BOX_HALF],
  [-BOX_HALF, BOX_HALF, -BOX_HALF],
  [-BOX_HALF, -BOX_HALF, BOX_HALF],
  [BOX_HALF, -BOX_HALF, BOX_HALF],
  [BOX_HALF, BOX_HALF, BOX_HALF],
  [-BOX_HALF, BOX_HALF, BOX_HALF],
];

const BOX_EDGES = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 4],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
];

export function BoundingBox() {
  const edges = useMemo(
    () => BOX_EDGES.map(([a, b]) => ({ start: BOX_CORNERS[a], end: BOX_CORNERS[b] })),
    [],
  );

  return (
    <group>
      <Segments limit={12} lineWidth={1.5} transparent opacity={0.7}>
        {edges.map((edge, i) => (
          <Segment key={i} {...edge} color='#475569' />
        ))}
      </Segments>
      <StaticAxisLabels />
    </group>
  );
}

function StaticAxisLabels() {
  return (
    <>
      <Billboard position={[BOX_HALF + 1, 0, 0]}>
        <Text fontSize={1} color='#ef4444'>
          X
        </Text>
      </Billboard>
      <Billboard position={[0, BOX_HALF + 1, 0]}>
        <Text fontSize={1} color='#22c55e'>
          Y
        </Text>
      </Billboard>
      <Billboard position={[0, 0, BOX_HALF + 1]}>
        <Text fontSize={1} color='#4f46e5'>
          Z
        </Text>
      </Billboard>
    </>
  );
}
