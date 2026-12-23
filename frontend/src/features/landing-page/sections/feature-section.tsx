'use client';

import { appearOnceViewport, fadeUp, staggerContainer } from '@/components/landing/motion-variants';
import { motion, useReducedMotion } from 'framer-motion';

interface ICapability {
  title: string;
  description: string;
  thumb: () => React.ReactNode;
}

const capabilities: ICapability[] = [
  {
    title: 'Interactive 2D graphing',
    description:
      'Plot functions, parametric equations and inequalities with real-time re-evaluation and draggable control points.',

    thumb: () => (
      <svg viewBox='0 0 120 90' aria-hidden='true'>
        <path d='M10,75 Q60,-5 110,75' fill='none' stroke='var(--plot-1)' strokeWidth='2.2' />
        <line
          x1='15'
          y1='53'
          x2='75'
          y2='24.2'
          stroke='var(--guide)'
          strokeWidth='1.4'
          strokeDasharray='3 3'
        />
        <circle cx='45' cy='38.6' r='3.2' fill='var(--plot-1)' />
      </svg>
    ),
  },
  {
    title: '3D surface visualisation',
    description:
      'Render implicit surfaces, vector fields and parametric curves with orbit controls, wireframe mode and adjustable lighting.',

    thumb: () => (
      <svg viewBox='0 0 120 90' aria-hidden='true'>
        <g stroke='var(--guide)' strokeWidth='1.2' opacity='0.8'>
          <line x1='15' y1='55' x2='60' y2='70' />
          <line x1='26.25' y1='46.75' x2='71.25' y2='60' />
          <line x1='37.5' y1='38.5' x2='82.5' y2='50' />
          <line x1='48.75' y1='30.25' x2='93.75' y2='40' />
          <line x1='60' y1='22' x2='105' y2='30' />
        </g>
        <g stroke='var(--plot-2)' strokeWidth='2.2'>
          <line x1='15' y1='55' x2='60' y2='22' />
          <line x1='60' y1='70' x2='105' y2='30' />
        </g>
      </svg>
    ),
  },
  {
    title: 'Geometry construction',
    description:
      'Compose points, lines, circles, polygons and transformations; dependencies re-solve as you drag the parents.',

    thumb: () => (
      <svg viewBox='0 0 120 90' aria-hidden='true'>
        <circle
          cx='57.5'
          cy='59'
          r='39.1'
          fill='none'
          stroke='var(--guide)'
          strokeWidth='1.2'
          strokeDasharray='3 3'
        />
        <polygon
          points='20,70 95,70 60,20'
          fill='none'
          stroke='var(--plot-3)'
          strokeWidth='2.2'
          strokeLinejoin='round'
        />
        <circle cx='20' cy='70' r='2.8' fill='var(--plot-3)' />
        <circle cx='95' cy='70' r='2.8' fill='var(--plot-3)' />
        <circle cx='60' cy='20' r='2.8' fill='var(--plot-3)' />
      </svg>
    ),
  },
  {
    title: 'Real-time computation',
    description:
      'The solver runs in a Web Worker against a Rust/Wasm kernel, so the main thread never blocks on meshing.',

    thumb: () => (
      <svg viewBox='0 0 120 90' aria-hidden='true'>
        <g fill='none' stroke='var(--guide)' strokeWidth='1.2' strokeDasharray='3 3'>
          <rect x='12' y='18' width='28' height='22' />
          <rect x='46' y='18' width='28' height='22' />
          <rect x='80' y='18' width='28' height='22' />
          <rect x='12' y='46' width='28' height='22' />
          <rect x='46' y='46' width='28' height='22' />
          <rect x='80' y='46' width='28' height='22' />
        </g>
        <rect x='46' y='18' width='28' height='22' fill='var(--plot-4)' opacity='0.85' />
        <rect x='80' y='46' width='28' height='22' fill='var(--plot-4)' opacity='0.5' />
      </svg>
    ),
  },
  {
    title: 'Expression parser',
    description:
      'Standard notation lowered to a flat bytecode program — no string evaluation, no allocation on the hot path.',

    thumb: () => (
      <svg viewBox='0 0 120 90' aria-hidden='true'>
        <g stroke='var(--guide)' strokeWidth='1.3'>
          <line x1='60' y1='20' x2='30' y2='58' />
          <line x1='60' y1='20' x2='90' y2='58' />
          <line x1='30' y1='58' x2='15' y2='78' />
          <line x1='30' y1='58' x2='45' y2='78' />
        </g>
        <circle cx='60' cy='20' r='7' fill='var(--plot-1)' />
        <circle cx='30' cy='58' r='6' fill='none' stroke='var(--plot-1)' strokeWidth='2' />
        <circle cx='90' cy='58' r='6' fill='none' stroke='var(--plot-1)' strokeWidth='2' />
        <circle
          cx='15'
          cy='78'
          r='4.5'
          fill='var(--surface-raised)'
          stroke='var(--plot-1)'
          strokeWidth='1.6'
        />
        <circle
          cx='45'
          cy='78'
          r='4.5'
          fill='var(--surface-raised)'
          stroke='var(--plot-1)'
          strokeWidth='1.6'
        />
      </svg>
    ),
  },
  {
    title: 'Library & artifacts',
    description:
      'Persist sheets to a personal library, revisit any construction, share a link or export the frame as an image.',

    thumb: () => (
      <svg viewBox='0 0 120 90' aria-hidden='true'>
        <g fill='none' strokeWidth='1.4'>
          <rect x='30' y='38' width='62' height='40' rx='6' stroke='var(--guide)' />
          <rect x='22' y='28' width='62' height='40' rx='6' stroke='var(--guide)' />
          <rect
            x='14'
            y='18'
            width='62'
            height='40'
            rx='6'
            stroke='var(--plot-2)'
            strokeWidth='2'
          />
        </g>
        <circle cx='98' cy='20' r='4' fill='var(--plot-2)' />
        <circle cx='98' cy='48' r='4' fill='var(--plot-2)' />
        <line x1='98' y1='24' x2='98' y2='44' stroke='var(--plot-2)' strokeWidth='1.6' />
      </svg>
    ),
  },
];

export function FeaturesSection() {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id='capabilities'
      className='bg-surface border-border-on-surface border-y py-16 sm:py-20 lg:py-24'
    >
      <div className='mx-auto max-w-7xl px-4 lg:px-6'>
        <h2 className='text-foreground text-2xl font-semibold tracking-tight text-balance sm:text-3xl lg:text-[2.375rem]'>
          What you can draw
        </h2>
        <p className='text-muted-foreground mt-3.5 max-w-[54ch] text-sm sm:text-base'>
          Six places to start, named after what you are building rather than how the engine works.
          Everything below runs client-side, with no server round trip between an edit and the
          rendered object.
        </p>

        <motion.ul
          className='mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3'
          initial={reducedMotion ? false : 'hidden'}
          whileInView='visible'
          viewport={appearOnceViewport}
          variants={staggerContainer(0.08)}
        >
          {capabilities.map((c) => (
            <motion.li key={c.title} variants={fadeUp} className='flex flex-col'>
              <div className='border-border-on-surface border-b pb-4'>{c.thumb()}</div>
              <h3 className='text-foreground mt-4 text-[1.0625rem] font-semibold tracking-tight'>
                {c.title}
              </h3>
              <p className='text-muted-foreground mt-1.5 text-sm leading-relaxed'>
                {c.description}
              </p>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
