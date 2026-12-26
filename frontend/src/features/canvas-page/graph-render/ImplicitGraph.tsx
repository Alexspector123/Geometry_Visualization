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

// How long the viewport must hold still before solving again
const WAIT_3D_SECONDS = 0.2;
const WAIT_2D_SECONDS = 0.05;

interface Props {
  viewportRef: React.RefObject<any>;
  element: IGeoElement;
  displayMode?: GraphDisplayMode;
}

export const ImplicitGraph = (props: Props) => {
  const { viewportRef, element, displayMode } = props;
  const is3D = useCanvasStore((state) => state.is3D);
  const syncGraphGeometry = useCanvasStore((state) => state.syncGraphGeometry);
  const removeGraphGeometry = useCanvasStore((state) => state.removeGraphGeometry);
  const { calculate, isPendingRef } = useGraphWorker(element.id);

  const stream = useMemo(() => new ChunkStream(), []);
  const [linePositions, setLinePositions] = useState<Float32Array | null>(null);

  // Saving previous sent, newest key and when it stopped changing
  const sentKeyRef = useRef('');
  const sentExpressionRef = useRef('');
  const lastKeyRef = useRef('');
  const lastAtRef = useRef(0);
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
      sentKeyRef.current = '';
      sentExpressionRef.current = '';
      lastKeyRef.current = '';
    }
  }, [expression, stream, element.id, removeGraphGeometry]);

  useFrame(({ clock }) => {
    const viewport = viewportRef.current;
    if (!expression || !viewport) return;

    const bounds = is3D ? calculate3DBounds(viewport) : calculate2DBounds(viewport);
    const resolution = is3D ? (bounds as { targetDepth: number }).targetDepth : viewport.zoom;
    const key = `${is3D}_${expression}_${bounds.minX.toFixed(3)}_${bounds.minY.toFixed(3)}_${bounds.minZ.toFixed(3)}_${bounds.initialSize.toFixed(3)}_${resolution}`;

    // The viewport moved: restart the wait
    if (key !== lastKeyRef.current) {
      lastKeyRef.current = key;
      lastAtRef.current = clock.elapsedTime;
    }
    if (isPendingRef.current || key === sentKeyRef.current) return;

    // A new definition goes out at once
    const isNewDefinition = expression !== sentExpressionRef.current;
    const wait = is3D ? WAIT_3D_SECONDS : WAIT_2D_SECONDS;
    if (!isNewDefinition && clock.elapsedTime - lastAtRef.current < wait) return;

    sentKeyRef.current = key;
    sentExpressionRef.current = expression;

    calculate(
      {
        definition: expression,
        is3D,
        bounds,
        zoom: viewport.zoom,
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
