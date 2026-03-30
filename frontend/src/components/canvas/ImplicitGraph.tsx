'use client';
import { MeshData } from '@/core/solvers/ImplicitSolver3D';
import { useGraphWorker } from '@/hooks/useGraphWorker';
import { GeoElement } from '@/interface';
import { useGeoStore } from '@/stores';
import { Segment, Segments } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

type Segments2D = [THREE.Vector3, THREE.Vector3][];

// Returns true if every value in the array is a finite number
function isValidBuffer(arr: Float32Array): boolean {
  for (let i = 0; i < arr.length; i++) {
    if (!isFinite(arr[i])) return false;
  }
  return arr.length > 0;
}

export const ImplicitGraph = (props: {
  viewportRef: React.RefObject<any>;
  element: GeoElement;
}) => {
  const { viewportRef, element } = props;
  const { is3D } = useGeoStore();

  const [segments, setSegments] = useState<Segments2D>([]);
  const [meshData, setMeshData] = useState<MeshData | null>(null);
  const geometryRef = useRef<THREE.BufferGeometry>(null);

  const meshGroupRef = useRef<THREE.Group>(null);

  const lastUpdateRef = useRef(0);
  const lastKeyRef = useRef('');

  const { updateQuadtree } = useGeoStore();

  const { calculate, isPending } = useGraphWorker();

  // Clean before switching dimension
  useEffect(() => {
    return () => {
      if (geometryRef.current) {
        geometryRef.current.dispose();
      }
      setSegments([]);
      setMeshData(null);
    };
  }, [is3D]);

  useEffect(() => {
    const geo = geometryRef.current;
    if (!geo) return;

    // Always dispose old attributes first — prevents stale buffer errors
    geo.dispose();

    if (
      !meshData ||
      meshData.positions.length === 0 ||
      meshData.indices.length === 0 ||
      !isValidBuffer(meshData.positions) ||
      !isValidBuffer(meshData.normals)
    ) {
      return;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(meshData.positions, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(meshData.normals, 3));
    geo.setIndex(new THREE.BufferAttribute(meshData.indices, 1));

    // Safe to call now — we know positions is non-empty and finite
    geo.computeBoundingSphere();
  }, [meshData]);

  // Clear input graph
  useEffect(() => {
    if (!element.definition || element.definition.trim() === '') {
      setSegments([]);
      setMeshData(null);
      lastKeyRef.current = '';
    }
  }, [element.definition]);

  useFrame(({ clock }) => {
    if (meshGroupRef.current && viewportRef.current?.scale) {
      meshGroupRef.current.scale.setScalar(viewportRef.current.scale);
    }
    if (clock.elapsedTime - lastUpdateRef.current < 0.15) return;
    if (isPending) return;

    const bounds = viewportRef.current;
    if (!bounds || !element.definition) return;

    const key = `${is3D}_${element.definition}_${bounds.minX?.toFixed(3)}_${bounds.maxX?.toFixed(3)}_${bounds.step?.toFixed(4)}`;
    if (key === lastKeyRef.current) return;

    lastUpdateRef.current = clock.elapsedTime;
    lastKeyRef.current = key;

    calculate(
      {
        type: is3D ? '3D' : '2D',
        definition: element.definition,
        is3D,
        bounds: { ...bounds },
        zoom: bounds.zoom,
      },
      (response) => {
        if (response.type === '3D') {
          setMeshData(response.data);
        } else {
          const vectorLines = response.data.lines.map(([s, e]: any) => [
            new THREE.Vector3(...s),
            new THREE.Vector3(...e),
          ]);
          setSegments(vectorLines);
          updateQuadtree(element.id, response.data.root);
        }
      },
    );
  });

  if (!element.isVisible) return null;
  if (is3D && !meshData) return null;
  if (!is3D && segments.length === 0) return null;

  if (is3D) {
    return (
      <group ref={meshGroupRef}>
        <mesh castShadow receiveShadow>
          <bufferGeometry ref={geometryRef} />
          <meshLambertMaterial color={element.color} side={THREE.DoubleSide} flatShading={true} />
        </mesh>
      </group>
    );
  }

  return (
    <Segments limit={20000} lineWidth={3}>
      {segments.map(([start, end], i) => (
        <Segment key={i} start={start} end={end} color={element.color} />
      ))}
    </Segments>
  );
};
