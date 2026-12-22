'use client';

import {
  appearOnceViewport,
  fadeInRight,
  fadeUp,
  staggerContainer,
} from '@/components/landing/motion-variants';
import PipelineDemo from '@/components/landing/pipeline-demo';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

interface Step {
  id: string;
  title: string;
  summary: string;
  detail: string;
  formula: string;
}

const steps: Step[] = [
  {
    id: '01',
    title: 'Declare the object',
    summary: 'Write an equation, or construct it on the canvas.',
    detail:
      'The expression is tokenised and lowered to a flat bytecode program. Evaluation uses fixed stack arrays, so no allocation happens on the hot path and the same program serves both scalar and interval evaluation.',
    formula: 'F(x, y, z) = x^4 + y^4 - 2.2*(x^2 + y^2) + 1.1',
  },
  {
    id: '02',
    title: 'Prune by interval arithmetic',
    summary: 'Discard every cell that provably contains no root.',
    detail:
      'Each octree cell is evaluated over intervals. If the resulting bound does not straddle zero, the cell cannot contain a root and the whole subtree is dropped. Only the surviving band near the surface is ever subdivided.',
    formula: '0 ∉ [F_lo, F_hi]  ⇒  prune subtree',
  },
  {
    id: '03',
    title: 'Extract the dual mesh',
    summary: 'One vertex per crossing cell, placed by QEF minimisation.',
    detail:
      'Edge roots are refined by bisection, normals come from dual numbers, and each cell solves a quadratic error function to place its vertex. Positions derive from integer grid indices, which is what makes seam vertices bit-identical across chunks.',
    formula: 'min Σ (nᵢ · (v − pᵢ))²   subject to cell clamping',
  },
  {
    id: '04',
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
  const [hovering, setHovering] = useState(false);
  const [pinned, setPinned] = useState(false);
  const paused = hovering || pinned;
  const reducedMotion = useReducedMotion();
  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % steps.length), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, reducedMotion]);

  const current = steps[active];

  const focusStep = (index: number) => {
    setActive(index);
    stepRefs.current[index]?.focus();
  };

  const onStepKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      focusStep((index + 1) % steps.length);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      focusStep((index - 1 + steps.length) % steps.length);
    }
  };

  return (
    <section className='bg-surface border-border-on-surface border-y py-16 sm:py-20 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 lg:px-6'>
        <h2 className='text-foreground text-2xl font-semibold tracking-tight text-balance sm:text-3xl lg:text-[2.375rem]'>
          How it works
        </h2>
        <p className='text-muted-foreground mt-3.5 max-w-[54ch] text-sm sm:text-base'>
          Four stages, from your equation to a surface you can orbit. Open one to see exactly what
          the engine does there, or let the sequence play on its own.
        </p>

        <div
          className='mt-10 grid gap-6 lg:mt-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10'
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onFocus={() => setHovering(true)}
          onBlur={() => setHovering(false)}
        >
          {/* Step list */}
          <motion.ol
            className='flex flex-col gap-2'
            initial={reducedMotion ? false : 'hidden'}
            whileInView='visible'
            viewport={appearOnceViewport}
            variants={staggerContainer(0.08)}
          >
            {steps.map((step, index) => {
              const isActive = index === active;
              return (
                <motion.li key={step.id} variants={fadeUp}>
                  <Button
                    ref={(el) => {
                      stepRefs.current[index] = el;
                    }}
                    variant='ghost'
                    onClick={() => setActive(index)}
                    onKeyDown={(event) => onStepKeyDown(event, index)}
                    aria-current={isActive ? 'step' : undefined}
                    className='hover:bg-surface-raised relative grid h-auto w-full grid-cols-[28px_1fr] items-start gap-3.5 rounded-lg p-3.5 text-left'
                  >
                    {isActive && (
                      <motion.div
                        layoutId='guide-highlight'
                        className='border-border-on-surface bg-surface-raised absolute inset-0 rounded-lg border'
                        transition={
                          reducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', bounce: 0.15, duration: 0.45 }
                        }
                      />
                    )}

                    <span
                      aria-hidden='true'
                      className={cn(
                        'relative z-10 flex size-7 items-center justify-center rounded-full border text-[13px] font-semibold',
                        isActive
                          ? 'bg-action border-action text-action-foreground'
                          : 'bg-surface-raised border-border-on-surface text-muted-foreground',
                      )}
                    >
                      {index + 1}
                    </span>

                    <div className='relative z-10 min-w-0'>
                      <h3 className='text-foreground text-[1.0625rem] font-semibold tracking-tight'>
                        {step.title}
                      </h3>
                      <p className='text-muted-foreground mt-1 text-sm leading-relaxed'>
                        {step.summary}
                      </p>

                      <AnimatePresence initial={false}>
                        {isActive && (
                          <motion.p
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: reducedMotion ? 0 : 0.2, ease: 'easeOut' }}
                            className='border-border-on-surface text-muted-foreground mt-3 overflow-hidden border-t pt-3 text-sm leading-relaxed'
                          >
                            {step.detail}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </Button>
                </motion.li>
              );
            })}
          </motion.ol>

          {/* Demo viewport */}
          <motion.div
            className='flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start'
            initial={reducedMotion ? false : 'hidden'}
            whileInView='visible'
            viewport={appearOnceViewport}
            variants={fadeInRight}
          >
            <figure className='bg-background border-border text-foreground m-0 overflow-hidden rounded-lg border'>
              <div className='border-border flex items-baseline justify-between gap-3 border-b px-4 py-3'>
                <span className='text-[0.9375rem] font-semibold tracking-tight'>
                  {current.title}
                </span>
                <span className='text-muted-foreground text-right text-[13px]'>
                  Step {active + 1} of {steps.length}
                </span>
              </div>
              <div className='aspect-4/3 w-full'>
                <PipelineDemo step={active} />
              </div>
            </figure>

            <AnimatePresence mode='wait'>
              <motion.code
                key={current.id}
                initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: reducedMotion ? 0 : 0.2, ease: 'easeOut' }}
                className='border-border bg-background text-foreground/90 block overflow-x-auto rounded-lg border px-3 py-2 font-mono text-[12px] leading-relaxed whitespace-pre'
              >
                {current.formula}
              </motion.code>
            </AnimatePresence>

            <div className='flex items-center gap-2' role='tablist' aria-label='Pipeline stages'>
              {steps.map((step, index) => (
                <Button
                  key={step.id}
                  variant='ghost'
                  role='tab'
                  aria-selected={index === active}
                  aria-label={`Show stage ${index + 1}: ${step.title}`}
                  onClick={() => setActive(index)}
                  className={cn(
                    'h-1 min-w-0 rounded-full p-0 transition-all',
                    index === active
                      ? 'bg-action hover:bg-action w-10'
                      : 'bg-border-on-surface hover:bg-foreground/25 w-5',
                  )}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
