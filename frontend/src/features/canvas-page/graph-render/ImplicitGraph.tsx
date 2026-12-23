'use client';
import { buildExpression } from '@/core/math/Expression';
import {
  releaseMainThreadEvaluator,
  syncMainThreadEvaluator,
} from '@/core/solvers/mainThreadEngine';
import { useGraphWorker } from '@/hooks/useGraphWorker';
import { GraphDisplayMode, IGeoElement } from '@/interface';
import { useCanvasStore } from '@/stores';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ImplicitGraph2D } from './ImplicitGraph2D';
import { ChunkStream, ImplicitGraph3D } from './ImplicitGraph3D';
import { calculate2DBounds, calculate3DBounds } from './util';

interface Props {
  viewportRef: React.RefObject<any>;
  element: IGeoElement;
  displayMode?: GraphDisplayMode;
}

export const ImplicitGraph = ({ viewportRef, element, displayMode }: Props) => {
  const is3D = useCanvasStore((state) => state.is3D);
  const syncGraphGeometry = useCanvasStore((state) => state.syncGraphGeometry);
  const removeGraphGeometry = useCanvasStore((state) => state.removeGraphGeometry);
  const { calculate, isPendingRef } = useGraphWorker(element.id);

  const stream = useMemo(() => new ChunkStream(), []);
  const [linePositions, setLinePositions] = useState<Float32Array | null>(null);

  const lastUpdateRef = useRef(0);
  const lastKeyRef = useRef('');
  const expression = useMemo(
    () => buildExpression(element.expression || element.definition, !!element.isImplicit, is3D),
    [element.expression, element.definition, element.isImplicit, is3D],
  );

  useEffect(() => () => removeGraphGeometry(element.id), [element.id, removeGraphGeometry]);

  useEffect(() => {
    if (!expression || expression.trim() === '') return;
    syncMainThreadEvaluator(element.id, expression);
    return () => releaseMainThreadEvaluator(element.id);
  }, [element.id, is3D, expression]);

  // Clear data on empty definition
  useEffect(() => {
    if (!expression || expression.trim() === '') {
      setLinePositions(null);
      stream.clear();
      removeGraphGeometry(element.id);
      lastKeyRef.current = '';
    }
  }, [expression, stream, element.id, removeGraphGeometry]);

  useFrame(({ clock }) => {
    if (isPendingRef.current || !expression || !viewportRef.current) return;
    if (clock.elapsedTime - lastUpdateRef.current < 0.15) return;

    const bounds = viewportRef.current;
    const finalBounds = is3D ? calculate3DBounds(bounds) : calculate2DBounds(bounds);

    const resolution = is3D ? (finalBounds as any).targetDepth : bounds.zoom;
    const key = `${is3D}_${expression}_${finalBounds.minX.toFixed(3)}_${finalBounds.minY.toFixed(3)}_${finalBounds.initialSize.toFixed(3)}_${resolution}`;

    if (key === lastKeyRef.current) return;

    lastUpdateRef.current = clock.elapsedTime;
    lastKeyRef.current = key;

    calculate(
      {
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
            syncGraphGeometry(element.id, message.data.segments);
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
        displayMode={displayMode}
        ownerId={element.id}
      />
    );
  }

  if (!is3D && linePositions) {
    return <ImplicitGraph2D linePositions={linePositions} color={element.color} />;
  }

  return null;
};
