'use client';
import { IMeshData } from '@/core/algorithms/Meshing';
import { useGraphWorker } from '@/hooks/useGraphWorker';
import { IGeoElement } from '@/interface';
import { useCanvasStore } from '@/stores';
import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import { ImplicitGraph2D } from './ImplicitGraph2D';
import { ImplicitGraph3D } from './ImplicitGraph3D';
import { calculate2DBounds, calculate3DBounds } from './util';

interface Props {
  viewportRef: React.RefObject<any>;
  element: IGeoElement;
}

export const ImplicitGraph = ({ viewportRef, element }: Props) => {
  const { is3D, updateQuadtree } = useCanvasStore();
  const { calculate, isPending } = useGraphWorker();

  const [meshData, setMeshData] = useState<IMeshData | null>(null);
  const [linePositions, setLinePositions] = useState<Float32Array | null>(null);

  const lastUpdateRef = useRef(0);
  const lastKeyRef = useRef('');

  // Clear data on empty definition
  useEffect(() => {
    if (!element.definition || element.definition.trim() === '') {
      setLinePositions(null);
      setMeshData(null);
      lastKeyRef.current = '';
    }
  }, [element.definition]);

  // Main Orchestration Loop
  useFrame(({ clock }) => {
    if (isPending || !element.definition || !viewportRef.current) return;
    if (clock.elapsedTime - lastUpdateRef.current < 0.15) return; // Throttle worker calls

    const bounds = viewportRef.current;
    const finalBounds = is3D ? calculate3DBounds(bounds) : calculate2DBounds(bounds);

    const key = `${is3D}_${element.definition}_${bounds.minX?.toFixed(3)}_${bounds.maxX?.toFixed(3)}_${bounds.step?.toFixed(4)}`;

    if (key === lastKeyRef.current) return;

    lastUpdateRef.current = clock.elapsedTime;
    lastKeyRef.current = key;

    calculate(
      {
        type: is3D ? '3D' : '2D',
        definition: element.definition,
        is3D,
        bounds: finalBounds,
        zoom: bounds.zoom,
      },
      (response) => {
        if (response.type === '3D') {
          setMeshData(response.data);
        } else {
          setLinePositions(response.data.positions);
          updateQuadtree(element.id, response.data.root);
        }
      },
    );
  });

  if (!element.isVisible) return null;

  if (is3D && meshData) {
    return (
      <ImplicitGraph3D
        meshData={meshData}
        color={element.color}
        viewportScale={viewportRef.current?.scale}
      />
    );
  }

  if (!is3D && linePositions) {
    return <ImplicitGraph2D linePositions={linePositions} color={element.color} />;
  }

  return null;
};
