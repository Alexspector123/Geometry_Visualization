'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Button } from '../ui';

type PresetId = 'sphere' | 'torus' | 'heart';

const PRESETS: { id: PresetId; label: string }[] = [
  { id: 'sphere', label: 'Sphere' },
  { id: 'torus', label: 'Torus' },
  { id: 'heart', label: 'Heart' },
];

const DRAG_TO_RADIANS = 0.012;
const KEY_STEP = 0.14;
const DAMPING = 0.94;
const IDLE_SPIN = 0.0016;
const STOP_THRESHOLD = 0.0004;

function heartGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.55);
  shape.bezierCurveTo(0, 0.85, -0.45, 1.05, -0.8, 0.7);
  shape.bezierCurveTo(-1.25, 0.25, -0.7, -0.4, 0, -1);
  shape.bezierCurveTo(0.7, -0.4, 1.25, 0.25, 0.8, 0.7);
  shape.bezierCurveTo(0.45, 1.05, 0, 0.85, 0, 0.55);
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.45,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 4,
    curveSegments: 24,
  });
}

function presetGeometry(preset: PresetId) {
  if (preset === 'sphere') return new THREE.SphereGeometry(1, 48, 32);
  if (preset === 'torus') return new THREE.TorusGeometry(0.78, 0.3, 24, 64);
  return heartGeometry();
}

// Spin state shared between the DOM pointer/keyboard handlers and the `useFrame` loop
interface SpinRig {
  dragging: boolean;
  dragDelta: { x: number; y: number };
  velocity: { x: number; y: number };
}

function Figure({
  preset,
  color,
  rig,
  reducedMotion,
  groupRef,
}: {
  preset: PresetId;
  color: string;
  rig: SpinRig;
  reducedMotion: boolean;
  groupRef: React.RefObject<THREE.Group | null>;
}) {
  const geometry = useMemo(() => presetGeometry(preset), [preset]);
  const isHeart = preset === 'heart';

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;

    if (rig.dragging) {
      group.rotation.y += rig.dragDelta.x;
      group.rotation.x = THREE.MathUtils.clamp(group.rotation.x + rig.dragDelta.y, -1.1, 1.1);
      rig.velocity.x = rig.dragDelta.x;
      rig.velocity.y = rig.dragDelta.y;
      rig.dragDelta.x = 0;
      rig.dragDelta.y = 0;
      return;
    }

    if (Math.abs(rig.velocity.x) > STOP_THRESHOLD || Math.abs(rig.velocity.y) > STOP_THRESHOLD) {
      group.rotation.y += rig.velocity.x;
      group.rotation.x = THREE.MathUtils.clamp(group.rotation.x + rig.velocity.y, -1.1, 1.1);
      rig.velocity.x *= DAMPING;
      rig.velocity.y *= DAMPING;
    } else if (!reducedMotion) {
      group.rotation.y += IDLE_SPIN;
    }
  });

  return (
    <group ref={groupRef} scale={isHeart ? 0.95 : 1}>
      <mesh geometry={geometry} rotation={isHeart ? [Math.PI, 0, 0] : [0, 0, 0]}>
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.06} />
      </mesh>
    </group>
  );
}

function readPlotColor() {
  if (typeof window === 'undefined') return '#1f5fe0';
  const value = getComputedStyle(document.documentElement).getPropertyValue('--plot-1').trim();
  return value || '#1f5fe0';
}

export function HeroFigure() {
  const [preset, setPreset] = useState<PresetId>('sphere');
  const [color, setColor] = useState('#1f5fe0');
  const groupRef = useRef<THREE.Group>(null);
  const rig = useRef<SpinRig>({
    dragging: false,
    dragDelta: { x: 0, y: 0 },
    velocity: { x: 0, y: 0 },
  }).current;
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const prefersReducedMotion = useReducedMotion();

  // Pick up the active theme's plot colour, and keep it in sync when the .dark class flips
  useEffect(() => {
    setColor(readPlotColor());
    const observer = new MutationObserver(() => setColor(readPlotColor()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    rig.dragging = true;
    rig.velocity.x = 0;
    rig.velocity.y = 0;
    pointer.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!rig.dragging || !pointer.current) return;
    const dx = event.clientX - pointer.current.x;
    const dy = event.clientY - pointer.current.y;
    pointer.current = { x: event.clientX, y: event.clientY };
    rig.dragDelta.x += dx * DRAG_TO_RADIANS;
    rig.dragDelta.y += dy * DRAG_TO_RADIANS;
  };

  const endDrag = () => {
    rig.dragging = false;
    pointer.current = null;
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const group = groupRef.current;
    if (!group) return;
    switch (event.key) {
      case 'ArrowLeft':
        group.rotation.y -= KEY_STEP;
        break;
      case 'ArrowRight':
        group.rotation.y += KEY_STEP;
        break;
      case 'ArrowUp':
        group.rotation.x = THREE.MathUtils.clamp(group.rotation.x - KEY_STEP, -1.1, 1.1);
        break;
      case 'ArrowDown':
        group.rotation.x = THREE.MathUtils.clamp(group.rotation.x + KEY_STEP, -1.1, 1.1);
        break;
      default:
        return;
    }
    rig.velocity.x = 0;
    rig.velocity.y = 0;
    event.preventDefault();
  };

  return (
    <div className='flex h-full flex-col'>
      <div
        className='border-border flex gap-2 overflow-x-auto border-b p-3'
        role='group'
        aria-label='Figure preset'
      >
        {PRESETS.map((item) => (
          <Button
            key={item.id}
            variant='ghost'
            size='sm'
            aria-pressed={preset === item.id}
            onClick={() => setPreset(item.id)}
            className='text-muted-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground rounded-full font-medium'
          >
            {item.label}
          </Button>
        ))}
      </div>

      <div
        className='focus-visible:outline-ring flex-1 cursor-grab touch-none focus-visible:outline-2 active:cursor-grabbing'
        role='img'
        aria-label={`An orbitable ${preset}. Drag or use the arrow keys to rotate it.`}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        onKeyDown={handleKeyDown}
      >
        <Canvas
          gl={{ alpha: true, antialias: true }}
          dpr={[1, 1.75]}
          camera={{ position: [0, 0, 3.4], fov: 40 }}
        >
          <ambientLight intensity={0.65} />
          <directionalLight position={[3, 4, 2]} intensity={1.1} />
          <directionalLight position={[-3, -2, -2]} intensity={0.3} />
          <Figure
            preset={preset}
            color={color}
            rig={rig}
            reducedMotion={!!prefersReducedMotion}
            groupRef={groupRef}
          />
        </Canvas>
      </div>
    </div>
  );
}
