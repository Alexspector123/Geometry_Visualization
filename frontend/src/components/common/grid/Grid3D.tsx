import { useGeoStore } from '@/stores';
import { Billboard, Grid, Segment, Segments, Text } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

const roundNum = (num: number) => Math.round(num * 1000000) / 1000000;

function calcNiceStep(zoom: number, targetPixelSpacing = 80): number {
  const targetWorldSpacing = targetPixelSpacing / zoom;
  const power = Math.pow(10, Math.floor(Math.log10(Math.max(targetWorldSpacing, 1e-10))));
  const normalized = targetWorldSpacing / power;
  if (normalized > 5) return 10 * power;
  if (normalized > 2) return 5 * power;
  if (normalized > 1) return 2 * power;
  return power;
}

const BOX_WORLD_SIZE = 22;
const BOX_HALF = BOX_WORLD_SIZE / 2;
const MAX_LABELS = 24;

// Fixed visual constants — these are in WORLD space, never change
const AXIS_RADIUS = 0.018; // visual radius in world units
const LABEL_SIZE = 0.7; // visual font size in world units
const LABEL_OFFSET = 0.35; // fixed offset from axis in world units

const CLIP_PLANES = [
  new THREE.Plane(new THREE.Vector3(1, 0, 0), BOX_HALF),
  new THREE.Plane(new THREE.Vector3(-1, 0, 0), BOX_HALF),
  new THREE.Plane(new THREE.Vector3(0, 1, 0), BOX_HALF),
  new THREE.Plane(new THREE.Vector3(0, -1, 0), BOX_HALF),
  new THREE.Plane(new THREE.Vector3(0, 0, 1), BOX_HALF),
  new THREE.Plane(new THREE.Vector3(0, 0, -1), BOX_HALF),
];

// Bounding box
const H = BOX_HALF;
const BOX_CORNERS: [number, number, number][] = [
  [-H, -H, -H],
  [H, -H, -H],
  [H, H, -H],
  [-H, H, -H],
  [-H, -H, H],
  [H, -H, H],
  [H, H, H],
  [-H, H, H],
];
const BOX_EDGES: [number, number][] = [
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

function BoundingBoxMesh() {
  const edges = useMemo(() => {
    const lines = [];
    for (const [a, b] of BOX_EDGES) {
      lines.push({ start: BOX_CORNERS[a], end: BOX_CORNERS[b] });
    }
    return lines;
  }, []);

  return (
    <group>
      <Segments limit={12} lineWidth={1.5} transparent opacity={0.7}>
        {edges.map((edge, i) => (
          <Segment key={i} start={edge.start} end={edge.end} color='#475569' />
        ))}
      </Segments>
      {/* Labels tĩnh cho X, Y, Z - Sử dụng Billboard để luôn hướng người dùng */}
      <Billboard position={[BOX_HALF + 1.0, 0, 0]}>
        <Text fontSize={0.6} color='#ef4444'>
          X
        </Text>
      </Billboard>
      <Billboard position={[0, BOX_HALF + 1.0, 0]}>
        <Text fontSize={0.6} color='#22c55e'>
          Y
        </Text>
      </Billboard>
      <Billboard position={[0, 0, BOX_HALF + 1.0]}>
        <Text fontSize={0.6} color='#4f46e5'>
          Z
        </Text>
      </Billboard>
    </group>
  );
}

// Label pool
type LabelRef = {
  groupRef: React.RefObject<THREE.Group | null>;
  textRef: React.RefObject<any>;
};
const makeLabelRef = (): LabelRef => ({ groupRef: { current: null }, textRef: { current: null } });

function LabelPool({
  refs,
  color,
  rotation,
}: {
  refs: LabelRef[];
  color: string;
  rotation: [number, number, number];
}) {
  return (
    <>
      {refs.map((r, i) => (
        <group key={i} ref={r.groupRef} visible={false}>
          <Text
            ref={r.textRef}
            fontSize={LABEL_SIZE}
            color={color}
            rotation={rotation}
            anchorX='center'
            anchorY='middle'
            renderOrder={1}
          >
            {''}
          </Text>
        </group>
      ))}
    </>
  );
}

// Axis meshes — geometry rebuilt imperatively via ref
// We use a ref-driven approach so we can update radius without remounting.
const AXIS_CONFIGS = [
  { rot: [0, 0, Math.PI / 2] as [number, number, number], color: '#ef4444' },
  { rot: [0, 0, 0] as [number, number, number], color: '#22c55e' },
  { rot: [Math.PI / 2, 0, 0] as [number, number, number], color: '#4f46e5' },
] as const;

function AxisCylinders({ meshRefs }: { meshRefs: React.RefObject<THREE.Mesh | null>[] }) {
  return (
    <>
      {AXIS_CONFIGS.map(({ rot, color }, i) => (
        <mesh key={i} ref={meshRefs[i]} rotation={rot}>
          <cylinderGeometry args={[AXIS_RADIUS, AXIS_RADIUS, BOX_WORLD_SIZE * 6, 6]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.85}
            clippingPlanes={CLIP_PLANES}
          />
        </mesh>
      ))}
    </>
  );
}

// ── Grid planes ───────────────────────────────────────────────────────────────
function GridPlanes({ primary, secondary, s }: { primary: number; secondary: number; s: number }) {
  const gridMaterialProps = useMemo(
    () => ({
      clippingPlanes: CLIP_PLANES,
      transparent: true,
      fadeDistance: 100,
      fadeStrength: 0,
      depthWrite: false,
    }),
    [],
  );

  return (
    <group>
      <Grid
        args={[BOX_WORLD_SIZE, BOX_WORLD_SIZE]}
        rotation={[Math.PI / 2, 0, 0]}
        sectionSize={primary}
        cellSize={secondary * s}
        sectionThickness={1}
        sectionColor='#94a3b8'
        cellThickness={0.8}
        cellColor='#e5e7eb'
        infiniteGrid={false}
        {...gridMaterialProps}
      />
    </group>
  );
}
// ── Main ──────────────────────────────────────────────────────────────────────
export const Grid3D = ({ viewportRef }: { viewportRef: React.MutableRefObject<any> }) => {
  const { gl } = useThree();
  const setGridStep = useGeoStore((state) => state.setGridStep);

  const scaleRef = useRef(1);
  const contentGroupRef = useRef<THREE.Group>(null);
  const axisMeshRefs = useMemo<React.RefObject<THREE.Mesh | null>[]>(
    () => [{ current: null }, { current: null }, { current: null }],
    [],
  );

  const stepKeyRef = useRef('');
  const [gridStep, setGridStepLocal] = useState({ primary: 1, secondary: 0.2 });

  const xRefs = useMemo(() => Array.from({ length: MAX_LABELS }, makeLabelRef), []);
  const yRefs = useMemo(() => Array.from({ length: MAX_LABELS }, makeLabelRef), []);
  const zRefs = useMemo(() => Array.from({ length: MAX_LABELS }, makeLabelRef), []);

  useEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);

  // Wheel: scale content group, NO clamp so zoom is unlimited
  const onWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 0.9 : 1.1;
      scaleRef.current = scaleRef.current * factor; // no clamp = unlimited

      const s = scaleRef.current;
      const inv = 1 / s;

      // Scale content
      contentGroupRef.current?.scale.setScalar(s);

      // Counter-scale axis radius so it stays visually constant
      axisMeshRefs.forEach((r) => {
        if (r.current) r.current.scale.setScalar(inv);
      });
    },
    [axisMeshRefs],
  );

  useEffect(() => {
    const el = gl.domElement;
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [gl, onWheel]);

  useFrame(() => {
    const s = scaleRef.current;

    const approxPxPerUnit = 600 / BOX_WORLD_SIZE;
    const effectiveZoom = s * approxPxPerUnit;
    const primary = calcNiceStep(effectiveZoom, 80);
    const secondary = primary / 5;

    const logicalHalf = BOX_HALF / s;

    viewportRef.current = {
      minX: -logicalHalf,
      maxX: logicalHalf,
      minY: -logicalHalf,
      maxY: logicalHalf,
      minZ: -logicalHalf,
      maxZ: logicalHalf,
      initialSize: logicalHalf * 2,
      step: primary,
      scale: s,
    };

    if (secondary !== useGeoStore.getState().gridStep) setGridStep(secondary);

    const newKey = `${primary}`;
    if (newKey !== stepKeyRef.current) {
      stepKeyRef.current = newKey;
      setGridStepLocal({ primary, secondary });
    }

    // Labels:
    // - fontSize in LOCAL space = LABEL_SIZE / s  → appears as LABEL_SIZE in world space
    // - offset  in LOCAL space = LABEL_OFFSET / s → appears as LABEL_OFFSET in world space
    const fontSize = LABEL_SIZE / s;
    const localOffset = LABEL_OFFSET / s;
    const start = Math.ceil(-logicalHalf / primary) * primary;

    updateAxis(xRefs, start, logicalHalf, primary, fontSize, localOffset, (v, o) => [v, o, 0]);
    updateAxis(yRefs, start, logicalHalf, primary, fontSize, localOffset, (v, o) => [o, v, 0]);
    updateAxis(zRefs, start, logicalHalf, primary, fontSize, localOffset, (v, o) => [o, 0, v]);
  });

  return (
    <group>
      <BoundingBoxMesh />
      <group ref={contentGroupRef}>
        <AxisCylinders meshRefs={axisMeshRefs} />

        <LabelPool refs={xRefs} color='#ef4444' rotation={[-Math.PI / 2, 0, 0]} />
        <LabelPool refs={yRefs} color='#22c55e' rotation={[0, Math.PI / 4, 0]} />
        <LabelPool refs={zRefs} color='#4f46e5' rotation={[-Math.PI / 2, 0, Math.PI / 2]} />
      </group>
    </group>
  );
};

// ── Imperative label updater ──────────────────────────────────────────────────
function updateAxis(
  pool: LabelRef[],
  start: number,
  half: number,
  step: number,
  fontSize: number,
  offset: number,
  pos: (v: number, o: number) => [number, number, number],
) {
  let idx = 0;
  for (let v = start; v <= half + step * 0.01 && idx < MAX_LABELS; v += step) {
    if (Math.abs(v) < step * 0.01) continue;
    const { groupRef, textRef } = pool[idx];
    const g = groupRef.current;
    if (g) {
      g.visible = true;
      const [px, py, pz] = pos(v, offset);
      g.position.set(px, py, pz);
    }
    const t = textRef.current;
    if (t) {
      t.fontSize = fontSize;
      if (t.text !== undefined) t.text = String(roundNum(v));
    }
    idx++;
  }
  for (; idx < MAX_LABELS; idx++) {
    const g = pool[idx].groupRef.current;
    if (g) g.visible = false;
  }
}
