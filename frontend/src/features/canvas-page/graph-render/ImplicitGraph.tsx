'use client';
import { registerCompiled, unregisterCompiled } from '@/core/solvers/compiledCache';
import { useGraphWorker } from '@/hooks/useGraphWorker';
import { IGeoElement } from '@/interface';
import { useCanvasStore } from '@/stores';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ImplicitGraph2D } from './ImplicitGraph2D';
import { ChunkStream, ImplicitGraph3D } from './ImplicitGraph3D';
import { calculate2DBounds, calculate3DBounds } from './util';

interface Props {
  viewportRef: React.RefObject<any>;
  element: IGeoElement;
}

export const ImplicitGraph = ({ viewportRef, element }: Props) => {
  const { is3D, updateQuadtree } = useCanvasStore();
  const { calculate, isPending } = useGraphWorker();

  const stream = useMemo(() => new ChunkStream(), []);
  const [linePositions, setLinePositions] = useState<Float32Array | null>(null);

  const lastUpdateRef = useRef(0);
  const lastKeyRef = useRef('');

  // Relations (`x^2 + y^2 = 1`) only compile in their zero form
  const expression = element.expression || element.definition;

  useEffect(() => {
    registerCompiled(element.id, expression);
  }, [element.id, expression]);

  useEffect(() => () => unregisterCompiled(element.id), [element.id]);

  // Clear data on empty definition
  useEffect(() => {
    if (!expression || expression.trim() === '') {
      setLinePositions(null);
      stream.clear();
      lastKeyRef.current = '';
    }
  }, [expression, stream]);

  useFrame(({ clock }) => {
    if (isPending || !expression || !viewportRef.current) return;
    if (clock.elapsedTime - lastUpdateRef.current < 0.15) return;

    const bounds = viewportRef.current;
    const finalBounds = is3D ? calculate3DBounds(bounds) : calculate2DBounds(bounds);

    const key = `${is3D}_${expression}_${bounds.minX?.toFixed(3)}_${bounds.maxX?.toFixed(3)}_${bounds.step?.toFixed(4)}`;

    if (key === lastKeyRef.current) return;

    lastUpdateRef.current = clock.elapsedTime;
    lastKeyRef.current = key;

    calculate(
      {
        type: is3D ? '3D' : '2D',
        definition: expression,
        is3D,
        bounds: finalBounds,
        zoom: bounds.zoom,
      },
      (message) => {
        switch (message.type) {
          case '3D_CHUNK':
            stream.push(message.jobId, message.data);
            break;
          case '3D_DONE':
            stream.finish(message.jobId);
            break;
          case '2D':
            setLinePositions(message.data.segments);
            updateQuadtree(element.id, message.data.leaves);
            break;
        }
      },
    );
  });

  if (!element.isVisible) return null;

  if (is3D && stream) {
    return (
      <ImplicitGraph3D
        stream={stream}
        color={element.color}
        visible={element.isVisible}
        viewportRef={viewportRef}
      />
    );
  }

  if (!is3D && linePositions) {
    return <ImplicitGraph2D linePositions={linePositions} color={element.color} />;
  }

  return null;
};
