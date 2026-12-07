'use client';

import { MonoChip, Section, SectionHeader } from '@/components/landing';
import {
  appearOnceViewport,
  fadeInRight,
  fadeUp,
  staggerContainer,
} from '@/components/landing/motion-variants';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Keyboard, type LucideIcon } from 'lucide-react';
import { useState } from 'react';

interface Modality {
  id: 'symbolic' | 'constructive';
  icon: LucideIcon;
  title: string;
  subtitle: string;
  blurb: string;
  trace: { label: string; value: string }[];
  affordances: string[];
  accent: string;
}

const metrics = [
  { label: 'Solver', value: 'Rust / Wasm' },
  { label: 'Topology', value: 'Dual contouring + QEF' },
  { label: 'Pruning', value: 'Interval arithmetic' },
];

const modalities: Modality[] = [
  {
    id: 'symbolic',
    icon: Keyboard,
    title: 'Symbolic authoring',
    subtitle: 'Algebra in, geometry out',
    blurb:
      'Type an equation and the parser lowers it to bytecode. Interval arithmetic prunes the octree before a single vertex exists, so the mesh you see is the solution set of what you wrote — not a sampled approximation of it.',
    trace: [
      { label: 'input', value: 'x^2 + y^2 - z^2 - 1' },
      { label: 'tokens', value: '[x, ^, 2, +, y, ^, 2, -, z, ^, 2, -, 1]' },
      { label: 'bytecode', value: '14 ops · 0 heap allocations' },
      { label: 'prune', value: 'IA bound excludes 0 → cell dropped' },
      { label: 'mesh', value: 'dual contouring + QEF → 41.2k tris' },
    ],
    affordances: ['implicit', 'parametric', 'inequalities', 'sliders'],
    accent: 'indigo',
  },
  {
    id: 'constructive',
    icon: Compass,
    title: 'Constructive authoring',
    subtitle: 'Geometry in, algebra out',
    blurb:
      'Place points, lines, circles and polygons directly on the canvas. Every construction is kept as a dependency graph, so dragging a parent updates its children — and the inferred equation is written back into the expression sheet.',
    trace: [
      { label: 'tool', value: 'circle(center, radius point)' },
      { label: 'A', value: '(0.00, 0.00)  free' },
      { label: 'B', value: '(2.50, 0.00)  free' },
      { label: 'c', value: 'circle(A, |AB|)  dependent' },
      { label: 'inferred', value: 'x^2 + y^2 - 6.25 = 0' },
    ],
    affordances: ['snapping', 'dependency graph', 'drag to solve', 'labels'],
    accent: 'cyan',
  },
];

export function InputModalitiesSection() {
  const [active, setActive] = useState<Modality['id']>('symbolic');
  const current = modalities.find((m) => m.id === active) ?? modalities[0];

  return (
    <Section id='authoring'>
      <SectionHeader
        index='03'
        label='Input modalities'
        title='Dual authoring paradigms over one geometric kernel'
        description='The same object can be declared algebraically or built by hand. Both paths converge on the identical solver, and either representation can be edited after the fact.'
      />

      <div className='grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8'>
        {/* Selector */}
        <motion.div
          className='flex flex-col gap-4'
          initial='hidden'
          whileInView='visible'
          viewport={appearOnceViewport}
          variants={staggerContainer(0.12)}
        >
          {modalities.map((m) => {
            const isActive = m.id === active;
            return (
              <motion.button
                key={m.id}
                type='button'
                onClick={() => setActive(m.id)}
                aria-pressed={isActive}
                variants={fadeUp}
                className={cn(
                  'relative cursor-pointer rounded border p-5 text-left transition-colors',
                  isActive
                    ? 'border-transparent'
                    : 'border-border bg-background hover:border-foreground/20 hover:bg-muted/30',
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId='modality-highlight'
                    className='border-foreground/25 bg-muted/60 absolute inset-0 rounded border'
                    transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }}
                  />
                )}
                <div className='relative z-10 flex items-start gap-4'>
                  <span
                    className={cn(
                      'flex size-10 shrink-0 items-center justify-center rounded border',
                      isActive
                        ? m.accent === 'indigo'
                          ? 'border-indigo-500/40 bg-indigo-500/10'
                          : 'border-cyan-500/40 bg-cyan-500/10'
                        : 'border-border bg-muted/50',
                    )}
                  >
                    <m.icon
                      className={cn(
                        'size-4',
                        isActive
                          ? m.accent === 'indigo'
                            ? 'text-indigo-600 dark:text-indigo-400'
                            : 'text-cyan-600 dark:text-cyan-400'
                          : 'text-muted-foreground',
                      )}
                    />
                  </span>
                  <div className='min-w-0'>
                    <p className='text-muted-foreground/70 font-mono text-[10px] tracking-[0.16em] uppercase'>
                      {m.subtitle}
                    </p>
                    <h3
                      className={cn(
                        'mt-1 text-sm font-semibold tracking-tight',
                        isActive ? 'text-foreground' : 'text-foreground/90',
                      )}
                    >
                      {m.title}
                    </h3>
                    <p className='text-muted-foreground mt-2 text-xs leading-relaxed'>{m.blurb}</p>
                    <div className='mt-3 flex flex-wrap gap-1.5'>
                      {m.affordances.map((a) => (
                        <MonoChip key={a}>{a}</MonoChip>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Trace panel */}
        <motion.div
          className='border-border bg-background flex flex-col overflow-hidden rounded border'
          initial='hidden'
          whileInView='visible'
          viewport={appearOnceViewport}
          variants={fadeInRight}
        >
          <div className='border-border flex items-center justify-between border-b px-4 py-2.5'>
            <span className='text-muted-foreground font-mono text-[11px] tracking-wide'>
              {current.id === 'symbolic' ? 'parse → prune → mesh' : 'construct → constrain → infer'}
            </span>
            <MonoChip>{current.id}</MonoChip>
          </div>

          <AnimatePresence mode='wait'>
            <motion.ol
              key={current.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className='divide-border/60 flex-1 divide-y'
            >
              {current.trace.map((row, i) => (
                <li key={row.label} className='flex items-baseline gap-4 px-4 py-3'>
                  <span className='text-muted-foreground/50 w-8 shrink-0 font-mono text-[10px]'>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className='text-muted-foreground w-20 shrink-0 font-mono text-[10px] tracking-[0.14em] uppercase'>
                    {row.label}
                  </span>
                  <span className='text-foreground/90 min-w-0 flex-1 font-mono text-[11px] leading-relaxed wrap-break-word'>
                    {row.value}
                  </span>
                </li>
              ))}
            </motion.ol>
          </AnimatePresence>
        </motion.div>
      </div>

      <motion.div
        className='mt-6 max-w-full sm:max-w-1/2'
        initial='hidden'
        whileInView='visible'
        viewport={appearOnceViewport}
        variants={staggerContainer(0.08)}
      >
        <dl className='border-border bg-border hidden w-full grid-cols-2 gap-px overflow-hidden rounded border lg:grid lg:grid-cols-3'>
          {metrics.map((m) => (
            <motion.div
              key={m.label}
              variants={fadeUp}
              className='bg-background/90 flex flex-col gap-1 px-3 py-3'
            >
              <dt className='text-muted-foreground/70 font-mono text-[10px] tracking-[0.16em] uppercase'>
                {m.label}
              </dt>
              <dd className='text-foreground/90 font-mono text-[11px] leading-snug'>{m.value}</dd>
            </motion.div>
          ))}
        </dl>
      </motion.div>
    </Section>
  );
}
