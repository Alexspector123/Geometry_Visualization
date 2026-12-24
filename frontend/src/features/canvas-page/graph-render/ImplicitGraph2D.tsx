import { FLOATS_PER_SEGMENT } from '@/constants';
import { ISegmentBuffer, segmentCount } from '@/interface/GraphGeometry';
import { useCanvasStore } from '@/stores/canvasStore';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

// Instance layout: centre x, centre y, length, angle
const FLOATS_PER_INSTANCE = 4;
const FLOATS_PER_MATRIX = 16;

const MIN_CAPACITY = 1024;
const MAX_CAPACITY = 1 << 16;

const THICK_LINE_FACTOR = 2.2;

const tempMatrixObject = new THREE.Object3D();

interface ISegmentBatch {
  data: Float32Array;
  count: number;
}

const EMPTY_BATCH: ISegmentBatch = { data: new Float32Array(0), count: 0 };

const capacityFor = (count: number): number =>
  count <= MIN_CAPACITY ? MIN_CAPACITY : Math.min(MAX_CAPACITY, 2 ** Math.ceil(Math.log2(count)));

const toSegmentBatch = (linePositions: ISegmentBuffer): ISegmentBatch => {
  const count = segmentCount(linePositions);
  if (count === 0) return EMPTY_BATCH;

  const data = new Float32Array(count * FLOATS_PER_INSTANCE);
  for (let i = 0; i < count; i++) {
    const s = i * FLOATS_PER_SEGMENT;
    const x1 = linePositions[s];
    const y1 = linePositions[s + 1];
    const dx = linePositions[s + 2] - x1;
    const dy = linePositions[s + 3] - y1;

    const d = i * FLOATS_PER_INSTANCE;
    data[d] = x1 + dx * 0.5;
    data[d + 1] = y1 + dy * 0.5;
    data[d + 2] = Math.hypot(dx, dy);
    data[d + 3] = Math.atan2(dy, dx);
  }
  return { data, count };
};

export const ImplicitGraph2D = (props: { linePositions: ISegmentBuffer; color: string }) => {
  const { linePositions, color } = props;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const segmentGeometry = useMemo(() => new THREE.PlaneGeometry(1, 1), []);

  useEffect(() => () => segmentGeometry.dispose(), [segmentGeometry]);

  const batch = useMemo(() => toSegmentBatch(linePositions), [linePositions]);

  // Grow on demand, shrink only after the count has stayed low for several solves
  const [capacity, setCapacity] = useState(MIN_CAPACITY);
  const lowSolvesRef = useRef(0);

  useEffect(() => {
    const required = capacityFor(batch.count);

    if (required >= capacity) {
      lowSolvesRef.current = 0;
      if (required > capacity) setCapacity(required);
      return;
    }

    lowSolvesRef.current += 1;
    if (lowSolvesRef.current < 16) return;

    lowSolvesRef.current = 0;
    setCapacity(required);
  }, [batch, capacity]);

  const uploadedMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const uploadedDataRef = useRef<Float32Array | null>(null);
  const uploadedThicknessRef = useRef(Number.NaN);

  useFrame(({ camera, size }) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const cam = camera as THREE.OrthographicCamera;
    const lineFactor = useCanvasStore.getState().thickLines ? THICK_LINE_FACTOR : 1;
    const thickness = ((2 * (cam.top - cam.bottom)) / (size.height * cam.zoom)) * lineFactor;

    if (
      uploadedMeshRef.current === mesh &&
      uploadedDataRef.current === batch.data &&
      uploadedThicknessRef.current === thickness
    ) {
      return;
    }
    uploadedMeshRef.current = mesh;
    uploadedDataRef.current = batch.data;
    uploadedThicknessRef.current = thickness;

    const { data } = batch;
    // A grow lands one render later, and the cap is hard: never write past the pool
    const count = Math.min(batch.count, mesh.instanceMatrix.count);
    mesh.count = count;
    if (count === 0) return;

    for (let i = 0; i < count; i++) {
      const d = i * FLOATS_PER_INSTANCE;
      tempMatrixObject.position.set(data[d], data[d + 1], 0);
      tempMatrixObject.rotation.z = data[d + 3];
      tempMatrixObject.scale.set(data[d + 2], thickness, 1);
      tempMatrixObject.updateMatrix();
      mesh.setMatrixAt(i, tempMatrixObject.matrix);
    }

    mesh.instanceMatrix.clearUpdateRanges();
    mesh.instanceMatrix.addUpdateRange(0, count * FLOATS_PER_MATRIX);
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      key={capacity}
      ref={meshRef}
      args={[segmentGeometry, undefined, capacity]}
      frustumCulled={false}
    >
      <meshBasicMaterial color={color} />
    </instancedMesh>
  );
};
