'use client';
import { useGeoStore } from '@/stores/geoStore';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

export const OptimizedLines = () => {
  const { points, lines, selectedId, selectObject } = useGeoStore();
  const geometryRef = useRef<THREE.BufferGeometry>(null);

  const { positions, colors, indicesMap } = useMemo(() => {
    const posArray: number[] = [];
    const colArray: number[] = [];
    const map: string[] = [];

    lines.forEach((l) => {
      const start = points.find((p) => p.id === l.startPointId);
      const end = points.find((p) => p.id === l.endPointId);

      if (start && end) {
        posArray.push(start.x, start.y, 0);
        posArray.push(end.x, end.y, 0);

        const isSelected = selectedId === l.id;
        const color = isSelected ? new THREE.Color('#ef4444') : new THREE.Color('black');

        colArray.push(color.r, color.g, color.b);
        colArray.push(color.r, color.g, color.b);

        map.push(l.id);
      }
    });

    return {
      positions: new Float32Array(posArray),
      colors: new Float32Array(colArray),
      indicesMap: map,
    };
  }, [points, lines, selectedId]);

  useLayoutEffect(() => {
    if (geometryRef.current) {
      geometryRef.current.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometryRef.current.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geometryRef.current.attributes.position.needsUpdate = true;
      geometryRef.current.attributes.color.needsUpdate = true;
      geometryRef.current.computeBoundingSphere();
    }
  }, [positions, colors]);

  const handleClick = (e: any) => {
    e.stopPropagation();
    if (e.index !== undefined) {
      const lineIndex = Math.floor(e.index / 2);
      const clickedLineId = indicesMap[lineIndex];
      if (clickedLineId) {
        selectObject(clickedLineId);
      }
    }
  };

  return (
    <lineSegments onClick={handleClick}>
      <bufferGeometry ref={geometryRef} />
      <lineBasicMaterial vertexColors={true} linewidth={2} />
    </lineSegments>
  );
};
