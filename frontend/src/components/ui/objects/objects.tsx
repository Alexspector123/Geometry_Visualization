'use client';

import { RoundedBox } from '@react-three/drei';
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

type ShapeId = 'cube' | 'sphere' | 'octahedron' | 'tetrahedron';

interface ShapeSpec {
  id: ShapeId;
  name: string;
  token: string;
  size: number;
  x: number;
}

const SPECS: ShapeSpec[] = [
  { id: 'cube', name: 'cube', token: '--plot-1', size: 1.1, x: -3 },
  { id: 'sphere', name: 'sphere', token: '--plot-3', size: 0.75, x: -1 },
  { id: 'octahedron', name: 'octahedron', token: '--plot-4', size: 0.85, x: 1 },
  { id: 'tetrahedron', name: 'tetrahedron', token: '--plot-2', size: 0.85, x: 3 },
];

// Velocity spec (Interaction)
const IMPULSE = 0.0035;
const MAX_SPEED = 0.12;
const FRICTION = 2.6;
const CUTOFF = 0.00005;

const DRAG_ROTATE_SPEED = 0.008; // direct rotation while the pointer is held down
const KEY_STEP = 0.18;
const FLOAT_SPEED = 1.5;
const FLOAT_RISE = 0.1; // world units

function readToken(name: string, fallback: string) {
  if (typeof window === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function ShapeGeometry({ id, size }: { id: ShapeId; size: number }) {
  if (id === 'sphere') return <sphereGeometry args={[size, 32, 24]} />;
  if (id === 'octahedron') return <octahedronGeometry args={[size]} />;
  return <tetrahedronGeometry args={[size]} />;
}

function InertiaShape({
  spec,
  color,
  phase,
  reducedMotion,
  onRef,
}: {
  spec: ShapeSpec;
  color: string;
  phase: number;
  reducedMotion: boolean;
  onRef: (node: THREE.Group | null) => void;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const dragging = useRef(false);
  const velocity = useRef({ rotX: 0, rotY: 0 }).current;
  const pointer = useRef<{ x: number; y: number } | null>(null);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    if (!dragging.current) {
      group.rotation.x += velocity.rotX;
      group.rotation.y += velocity.rotY;
      const damping = Math.exp(-FRICTION * delta);
      velocity.rotX *= damping;
      velocity.rotY *= damping;
      if (Math.abs(velocity.rotX) < CUTOFF) velocity.rotX = 0;
      if (Math.abs(velocity.rotY) < CUTOFF) velocity.rotY = 0;
    }

    const bob = reducedMotion
      ? 0
      : Math.sin(state.clock.elapsedTime * FLOAT_SPEED + phase) * FLOAT_RISE;
    group.position.y = bob;
  });

  // A flick past it sets it going
  const push = (dx: number, dy: number) => {
    velocity.rotX = THREE.MathUtils.clamp(velocity.rotX + dy * IMPULSE, -MAX_SPEED, MAX_SPEED);
    velocity.rotY = THREE.MathUtils.clamp(velocity.rotY + dx * IMPULSE, -MAX_SPEED, MAX_SPEED);
  };

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    dragging.current = true;
    pointer.current = { x: event.clientX, y: event.clientY };
    (event.target as Element).setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event: ThreeEvent<PointerEvent>) => {
    if (!pointer.current) {
      pointer.current = { x: event.clientX, y: event.clientY };
      return;
    }
    const dx = event.clientX - pointer.current.x;
    const dy = event.clientY - pointer.current.y;
    pointer.current = { x: event.clientX, y: event.clientY };

    const group = groupRef.current;
    if (dragging.current && group) {
      group.rotation.x += dy * DRAG_ROTATE_SPEED;
      group.rotation.y += dx * DRAG_ROTATE_SPEED;
    }
    push(dx, dy);
  };

  const endDrag = () => {
    dragging.current = false;
    pointer.current = null;
    // Reduced motion gets a clean stop instead of coasting on released inertia
    if (reducedMotion) {
      velocity.rotX = 0;
      velocity.rotY = 0;
    }
  };

  return (
    <group
      ref={(node) => {
        groupRef.current = node;
        onRef(node);
      }}
      position={[spec.x, 0, 0]}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerLeave={endDrag}
    >
      {spec.id === 'cube' ? (
        <RoundedBox
          args={[spec.size, spec.size, spec.size]}
          radius={spec.size * 0.12}
          smoothness={4}
        >
          <meshStandardMaterial color={color} roughness={0.4} metalness={0.05} />
        </RoundedBox>
      ) : (
        <mesh>
          <ShapeGeometry id={spec.id} size={spec.size} />
          <meshStandardMaterial color={color} roughness={0.4} metalness={0.05} />
        </mesh>
      )}
    </group>
  );
}

function Scene({
  colors,
  reducedMotion,
  groupRefs,
}: {
  colors: string[];
  reducedMotion: boolean;
  groupRefs: React.RefObject<(THREE.Group | null)[]>;
}) {
  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 2]} intensity={1} />
      {SPECS.map((spec, index) => (
        <InertiaShape
          key={spec.id}
          spec={spec}
          color={colors[index]}
          phase={index * 1.3}
          reducedMotion={reducedMotion}
          onRef={(node) => {
            groupRefs.current[index] = node;
          }}
        />
      ))}
    </>
  );
}

export default function FourObjects() {
  const [colors, setColors] = useState(() => SPECS.map((spec) => readToken(spec.token, '#1f5fe0')));
  const [visible, setVisible] = useState(true);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const groupRefs = useRef<(THREE.Group | null)[]>([]);
  const prefersReducedMotion = useReducedMotion();

  // Colours for --plot-1 to 4
  useEffect(() => {
    setColors(SPECS.map((spec) => readToken(spec.token, '#1f5fe0')));
    const observer = new MutationObserver(() => {
      setColors(SPECS.map((spec) => readToken(spec.token, '#1f5fe0')));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Stop the render loop once the strip scrolls out of view or the tab is hidden
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const intersection = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    intersection.observe(el);

    const onVisibilityChange = () => setVisible(!document.hidden && el.isConnected);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      intersection.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const bumpByKey = (index: number, key: string) => {
    const group = groupRefs.current[index];
    if (!group) return;
    if (key === 'ArrowLeft') group.rotation.y -= KEY_STEP;
    else if (key === 'ArrowRight') group.rotation.y += KEY_STEP;
    else if (key === 'ArrowUp') group.rotation.x -= KEY_STEP;
    else if (key === 'ArrowDown') group.rotation.x += KEY_STEP;
  };

  return (
    <div className='flex flex-col items-center gap-2'>
      <div
        ref={wrapperRef}
        role='img'
        aria-label='Four shapes you can drag to spin'
        className='h-28 w-full sm:h-32'
      >
        <Canvas
          gl={{ alpha: true, antialias: true }}
          dpr={[1, 1.75]}
          frameloop={visible ? 'always' : 'never'}
          camera={{ position: [0, 0, 8], fov: 38 }}
        >
          <Scene colors={colors} reducedMotion={!!prefersReducedMotion} groupRefs={groupRefs} />
        </Canvas>
      </div>

      <div className='sr-only flex gap-2 focus-within:not-sr-only focus-within:static'>
        {SPECS.map((spec, index) => (
          <button
            key={spec.id}
            type='button'
            aria-label={`Rotate the ${spec.name}`}
            onKeyDown={(event) => {
              if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
                event.preventDefault();
                bumpByKey(index, event.key);
              }
            }}
            className='border-border bg-background text-muted-foreground hover:text-foreground focus-visible:outline-action rounded px-2 py-1 text-xs focus-visible:outline-2 focus-visible:outline-offset-2'
          >
            {spec.name}
          </button>
        ))}
      </div>
    </div>
  );
}
