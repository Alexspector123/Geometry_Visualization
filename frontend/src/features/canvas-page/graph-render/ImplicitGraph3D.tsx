import { CLIP_PLANES } from '@/components/common/grid/3DGrid/utils';
import { picker3D } from '@/features/plotting-tool/hit/3DHandler/Picker3D';
import { GraphDisplayMode, IMeshChunk } from '@/interface/Meshing';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { isValidBuffer } from './util';

// Max vertices uploaded to the GPU per frame (~6MB pos+normal)
const UPLOAD_BUDGET_VERTICES = 250_000;
const MIN_VERTEX_CAPACITY = 1 << 12;

// How long a freshly uploaded chunk takes to fade from invisible to solid
const FADE_DURATION_MS = 180;

export class ChunkStream {
  pending: IMeshChunk[] = [];
  resetRequested = false;
  private jobId = -1;

  push(jobId: number, chunk: IMeshChunk) {
    this.startJob(jobId);
    this.pending.push(chunk);
  }

  // A job that finishes without any chunk still replaces the previous mesh
  finish(jobId: number) {
    this.startJob(jobId);
  }

  clear() {
    this.jobId = -1;
    this.pending.length = 0;
    this.resetRequested = true;
  }

  private startJob(jobId: number) {
    if (jobId === this.jobId) return;
    this.jobId = jobId;
    this.pending.length = 0;
    this.resetRequested = true;
  }
}

interface Slot {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
  vertexCapacity: number;
  indexCapacity: number;
  fade: number;
}

// Round up to the next power of two, with a minimum of MIN_VERTEX_CAPACITY
const capacityFor = (count: number) =>
  2 ** Math.ceil(Math.log2(Math.max(count, MIN_VERTEX_CAPACITY)));

const createPooledGeometry = (vertexCapacity: number, indexCapacity: number) => {
  const geo = new THREE.BufferGeometry();
  const attr = (array: Float32Array | Uint32Array, itemSize: number) =>
    new THREE.BufferAttribute(array, itemSize).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', attr(new Float32Array(vertexCapacity * 3), 3));
  geo.setAttribute('normal', attr(new Float32Array(vertexCapacity * 3), 3));
  geo.setIndex(attr(new Uint32Array(indexCapacity), 1));
  geo.boundingBox = new THREE.Box3();
  geo.boundingSphere = new THREE.Sphere();
  return geo;
};

// Copies `data` into the head of a pooled attribute and uploads only that range
const writeAttribute = (attr: THREE.BufferAttribute, data: Float32Array | Uint32Array) => {
  (attr.array as Float32Array | Uint32Array).set(data, 0);
  attr.clearUpdateRanges();
  attr.addUpdateRange(0, data.length);
  attr.needsUpdate = true;
};

const uploadChunk = (slot: Slot, chunk: IMeshChunk) => {
  const vertexCount = chunk.verticePositions.length / 3;
  const indexCount = chunk.indices.length;

  // Grow-only: reallocate (and free the old GPU buffers) only when the chunk does not fit.
  if (vertexCount > slot.vertexCapacity || indexCount > slot.indexCapacity) {
    slot.vertexCapacity = Math.max(slot.vertexCapacity, capacityFor(vertexCount));
    slot.indexCapacity = Math.max(slot.indexCapacity, capacityFor(indexCount));
    slot.mesh.geometry.dispose();
    slot.mesh.geometry = createPooledGeometry(slot.vertexCapacity, slot.indexCapacity);
  }

  // Write the chunk data into the pooled geometry and upload only the used range to the GPU
  const geo = slot.mesh.geometry;
  writeAttribute(geo.getAttribute('position') as THREE.BufferAttribute, chunk.verticePositions);
  writeAttribute(geo.getAttribute('normal') as THREE.BufferAttribute, chunk.normals);
  writeAttribute(geo.getIndex()!, chunk.indices);
  geo.setDrawRange(0, indexCount);

  // Bounds from the live data only; computeBounding*() would scan the stale tail of the pool.
  geo.boundingBox!.setFromArray(chunk.verticePositions);
  geo.boundingBox!.getBoundingSphere(geo.boundingSphere!);
  slot.mesh.visible = true;

  slot.fade = 0;
  slot.mesh.material.transparent = true;
  slot.mesh.material.opacity = 0;
};

// Advances the fade of all slots that are still fading in based on the time delta since the last frame
const advanceFades = (slots: Slot[], usedSlots: number, deltaMs: number) => {
  const step = deltaMs / FADE_DURATION_MS;
  for (let i = 0; i < usedSlots; i++) {
    if (slots[i].fade >= 1) continue;
    slots[i].fade = Math.min(1, slots[i].fade + step);
    slots[i].mesh.material.opacity = slots[i].fade;
    if (slots[i].fade >= 1) slots[i].mesh.material.transparent = false;
  }
};

export const ImplicitGraph3D = (props: {
  stream: ChunkStream;
  color: string;
  visible: boolean;
  viewportRef: React.RefObject<any>;
  displayMode?: GraphDisplayMode;
  ownerId: string;
}) => {
  const { stream, color, visible, viewportRef, displayMode = 'solid', ownerId } = props;
  const groupRef = useRef<THREE.Group>(null);
  const slotsRef = useRef<Slot[]>([]);
  const usedSlotsRef = useRef(0);

  const material = useMemo(
    () =>
      new THREE.MeshLambertMaterial({
        side: THREE.DoubleSide,
        clippingPlanes: CLIP_PLANES,
        clipShadows: true,
      }),
    [],
  );
  useEffect(() => {
    material.color.set(color);
    // Each slot holds its own clone so fade-in opacity can differ per slot
    for (const slot of slotsRef.current) {
      (slot.mesh.material as THREE.MeshLambertMaterial).color.set(color);
    }
  }, [material, color]);

  useEffect(() => {
    const wireframe = displayMode === 'wireframe';
    material.wireframe = wireframe;
    for (const slot of slotsRef.current) {
      (slot.mesh.material as THREE.MeshLambertMaterial).wireframe = wireframe;
    }
  }, [material, displayMode]);

  useEffect(
    () => () => {
      for (const slot of slotsRef.current) {
        picker3D.unregisterMesh(slot.mesh);
        slot.mesh.geometry.dispose();
        slot.mesh.material.dispose();
      }
      picker3D.unregisterOwner(ownerId);
      slotsRef.current = [];
      material.dispose();
    },
    [material, ownerId],
  );

  useFrame((_state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    group.scale.setScalar(viewportRef.current?.scale ?? 1);
    const offset = viewportRef.current?.offset;
    if (offset) group.position.set(offset[0], offset[1], offset[2]);

    const slots = slotsRef.current;
    if (stream.resetRequested) {
      stream.resetRequested = false;
      for (let i = 0; i < usedSlotsRef.current; i++) slots[i].mesh.visible = false;
      usedSlotsRef.current = 0;
    }

    let budget = UPLOAD_BUDGET_VERTICES;
    while (budget > 0 && stream.pending.length > 0) {
      const chunk = stream.pending.shift()!;
      if (!isValidBuffer(chunk.verticePositions) || chunk.indices.length === 0) continue;

      let slot = slots[usedSlotsRef.current];
      if (!slot) {
        const mesh = new THREE.Mesh(
          createPooledGeometry(MIN_VERTEX_CAPACITY, MIN_VERTEX_CAPACITY),
          material.clone(),
        );
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        picker3D.registerMesh(ownerId, mesh);
        slot = {
          mesh,
          vertexCapacity: MIN_VERTEX_CAPACITY,
          indexCapacity: MIN_VERTEX_CAPACITY,
          fade: 1,
        };
        slots.push(slot);
      }
      uploadChunk(slot, chunk);
      usedSlotsRef.current++;
      budget -= chunk.verticePositions.length / 3;
    }

    advanceFades(slots, usedSlotsRef.current, delta * 1000);
  });

  return <group ref={groupRef} visible={visible} />;
};
