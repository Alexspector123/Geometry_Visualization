'use client';

import { Formula, MonoChip, Section, SectionHeader } from '@/components/landing';
import {
  appearOnceViewport,
  fadeInRight,
  fadeUp,
  staggerContainer,
} from '@/components/landing/motion-variants';
import PipelineDemo from '@/components/landing/pipeline-demo';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { Binary, Boxes, Orbit, PenLine, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Step {
  id: string;
  icon: LucideIcon;
  title: string;
  summary: string;
  detail: string;
  formula: string;
}

const steps: Step[] = [
  {
    id: '01',
    icon: PenLine,
    title: 'Declare the object',
    summary: 'Write an equation, or construct it on the canvas.',
    detail:
      'The expression is tokenised and lowered to a flat bytecode program. Evaluation uses fixed stack arrays, so no allocation happens on the hot path and the same program serves both scalar and interval evaluation.',
    formula: 'F(x, y, z) = x^4 + y^4 - 2.2*(x^2 + y^2) + 1.1',
  },
  {
    id: '02',
    icon: Binary,
    title: 'Prune by interval arithmetic',
    summary: 'Discard every cell that provably contains no root.',
    detail:
      'Each octree cell is evaluated over intervals. If the resulting bound does not straddle zero, the cell cannot contain a root and the whole subtree is dropped. Only the surviving band near the surface is ever subdivided.',
    formula: '0 ∉ [F_lo, F_hi]  ⇒  prune subtree',
  },
  {
    id: '03',
    icon: Boxes,
    title: 'Extract the dual mesh',
    summary: 'One vertex per crossing cell, placed by QEF minimisation.',
    detail:
      'Edge roots are refined by bisection, normals come from dual numbers, and each cell solves a quadratic error function to place its vertex. Positions derive from integer grid indices, which is what makes seam vertices bit-identical across chunks.',
    formula: 'min Σ (nᵢ · (v − pᵢ))²   subject to cell clamping',
  },
  {
    id: '04',
    icon: Orbit,
    title: 'Stream, render, explore',
    summary: 'Chunks upload under a per-frame vertex budget.',
    detail:
      'The worker emits meshed chunks as transferable buffers. Pooled, grow-only geometries are updated in place inside the render loop, so a large surface appears progressively instead of stalling the GPU.',
    formula: 'chunk → transfer → setDrawRange → frame',
  },
];

const AUTOPLAY_MS = 6000;

export function HowItWorksSection() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % steps.length), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused]);

  const current = steps[active];

  return (
    <Section id='pipeline'>
      <SectionHeader
        index='05'
        label='Interactive demo'
        title='How a definition becomes a surface'
        description='Four stages, each visible on the right as it runs. Select a stage to inspect it, or let the sequence play.'
      />

      <div
        className='grid gap-6 lg:grid-cols-2 lg:gap-8'
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* Stage list */}
        <motion.ol
          className='flex flex-col gap-3'
          initial='hidden'
          whileInView='visible'
          viewport={appearOnceViewport}
          variants={staggerContainer(0.1)}
        >
          {steps.map((step, index) => {
            const isActive = index === active;
            return (
              <motion.li key={step.id} variants={fadeUp}>
                <button
                  type='button'
                  onClick={() => setActive(index)}
                  aria-current={isActive ? 'step' : undefined}
                  className={cn(
                    'relative flex w-full cursor-pointer gap-4 rounded border p-4 text-left transition-colors',
                    isActive
                      ? 'border-transparent'
                      : 'border-border bg-background hover:border-foreground/20 hover:bg-muted/30',
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId='guide-highlight'
                      className='border-foreground/25 bg-muted/60 absolute inset-0 rounded border'
                      transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }}
                    />
                  )}
                  <span
                    className={cn(
                      'relative z-10 flex size-10 shrink-0 items-center justify-center rounded border',
                      isActive
                        ? 'border-indigo-500/40 bg-indigo-500/10'
                        : 'border-border bg-muted/50',
                    )}
                  >
                    <step.icon
                      className={cn(
                        'size-4',
                        isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-muted-foreground',
                      )}
                    />
                  </span>

                  <div className='relative z-10 min-w-0 flex-1'>
                    <div className='flex items-center gap-2'>
                      <span className='text-muted-foreground/70 font-mono text-[10px] tracking-[0.18em]'>
                        STEP {step.id}
                      </span>
                      {isActive && (
                        <MonoChip className='text-indigo-600 dark:text-indigo-300/80'>
                          active
                        </MonoChip>
                      )}
                    </div>
                    <h3
                      className={cn(
                        'mt-1 text-sm font-semibold tracking-tight',
                        isActive ? 'text-foreground' : 'text-foreground/90',
                      )}
                    >
                      {step.title}
                    </h3>
                    <p className='text-muted-foreground mt-1 text-xs leading-relaxed'>
                      {step.summary}
                    </p>

                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.2, ease: 'easeOut' }}
                          className='border-border text-muted-foreground mt-3 border-t pt-3 text-xs leading-relaxed'
                        >
                          {step.detail}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </button>
              </motion.li>
            );
          })}
        </motion.ol>

        {/* Demo viewport */}
        <motion.div
          className='flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start'
          initial='hidden'
          whileInView='visible'
          viewport={appearOnceViewport}
          variants={fadeInRight}
        >
          <div className='border-border bg-background overflow-hidden rounded border'>
            <div className='border-border flex items-center justify-between border-b px-4 py-2.5'>
              <span className='text-muted-foreground font-mono text-[11px] tracking-wide'>
                stage {current.id} · viewport
              </span>
            </div>
            <div className='aspect-4/3 w-full'>
              <PipelineDemo step={active} />
            </div>
          </div>

          <AnimatePresence mode='wait'>
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <Formula>{current.formula}</Formula>
            </motion.div>
          </AnimatePresence>

          <div className='flex items-center gap-2' role='tablist' aria-label='Pipeline stages'>
            {steps.map((step, index) => (
              <button
                key={step.id}
                type='button'
                role='tab'
                aria-selected={index === active}
                aria-label={`Show stage ${step.id}: ${step.title}`}
                onClick={() => setActive(index)}
                className={cn(
                  'h-1 cursor-pointer rounded-full transition-all',
                  index === active
                    ? 'w-10 bg-indigo-500 dark:bg-indigo-400'
                    : 'bg-border hover:bg-foreground/25 w-5',
                )}
              />
            ))}
            <span className='text-muted-foreground/70 ml-auto font-mono text-[10px] tracking-[0.14em] uppercase'>
              {paused ? 'paused' : 'auto'}
            </span>
          </div>
        </motion.div>
      </div>
    </Section>
  );
}
