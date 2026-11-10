'use client';

import { cn } from '@/lib/utils';
import { Binary, Boxes, Orbit, PenLine, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Formula, MonoChip, Section, SectionHeader } from './landing-primitives';
import PipelineDemo from './pipeline-demo';

interface Step {
  id: string;
  icon: LucideIcon;
  title: string;
  summary: string;
  detail: string;
  formula: string;
  stats: { label: string; value: string }[];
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
    stats: [
      { label: 'parse', value: '< 1 ms' },
      { label: 'ops', value: '14' },
    ],
  },
  {
    id: '02',
    icon: Binary,
    title: 'Prune by interval arithmetic',
    summary: 'Discard every cell that provably contains no root.',
    detail:
      'Each octree cell is evaluated over intervals. If the resulting bound does not straddle zero, the cell cannot contain a root and the whole subtree is dropped. Only the surviving band near the surface is ever subdivided.',
    formula: '0 ∉ [F_lo, F_hi]  ⇒  prune subtree',
    stats: [
      { label: 'depth', value: '7' },
      { label: 'pruned', value: '96.4%' },
    ],
  },
  {
    id: '03',
    icon: Boxes,
    title: 'Extract the dual mesh',
    summary: 'One vertex per crossing cell, placed by QEF minimisation.',
    detail:
      'Edge roots are refined by bisection, normals come from dual numbers, and each cell solves a quadratic error function to place its vertex. Positions derive from integer grid indices, which is what makes seam vertices bit-identical across chunks.',
    formula: 'min Σ (nᵢ · (v − pᵢ))²   subject to cell clamping',
    stats: [{ label: 'seams', value: 'watertight' }],
  },
  {
    id: '04',
    icon: Orbit,
    title: 'Stream, render, explore',
    summary: 'Chunks upload under a per-frame vertex budget.',
    detail:
      'The worker emits meshed chunks as transferable buffers. Pooled, grow-only geometries are updated in place inside the render loop, so a large surface appears progressively instead of stalling the GPU.',
    formula: 'chunk → transfer → setDrawRange → frame',
    stats: [
      { label: 'thread', value: 'worker' },
      { label: 'copies', value: '1 / chunk' },
    ],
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
        <ol className='flex flex-col gap-3'>
          {steps.map((step, index) => {
            const isActive = index === active;
            return (
              <li key={step.id}>
                <button
                  type='button'
                  onClick={() => setActive(index)}
                  aria-current={isActive ? 'step' : undefined}
                  className={cn(
                    'flex w-full cursor-pointer gap-4 rounded border p-4 text-left transition-colors',
                    isActive
                      ? 'border-zinc-700 bg-zinc-900/70'
                      : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700/70 hover:bg-zinc-900/40',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-10 shrink-0 items-center justify-center rounded border',
                      isActive
                        ? 'border-indigo-500/40 bg-indigo-500/10'
                        : 'border-zinc-800 bg-zinc-900',
                    )}
                  >
                    <step.icon
                      className={cn('size-4', isActive ? 'text-indigo-400' : 'text-zinc-500')}
                    />
                  </span>

                  <div className='min-w-0 flex-1'>
                    <div className='flex items-center gap-2'>
                      <span className='font-mono text-[10px] tracking-[0.18em] text-zinc-600'>
                        STEP {step.id}
                      </span>
                      {isActive && <MonoChip className='text-indigo-300/80'>active</MonoChip>}
                    </div>
                    <h3
                      className={cn(
                        'mt-1 text-sm font-semibold tracking-tight',
                        isActive ? 'text-zinc-100' : 'text-zinc-300',
                      )}
                    >
                      {step.title}
                    </h3>
                    <p className='mt-1 text-xs leading-relaxed text-zinc-500'>{step.summary}</p>

                    {isActive && (
                      <p className='mt-3 border-t border-zinc-800 pt-3 text-xs leading-relaxed text-zinc-400'>
                        {step.detail}
                      </p>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Demo viewport */}
        <div className='flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start'>
          <div className='overflow-hidden rounded border border-zinc-800 bg-zinc-950'>
            <div className='flex items-center justify-between border-b border-zinc-800 px-4 py-2.5'>
              <span className='font-mono text-[11px] tracking-wide text-zinc-500'>
                stage {current.id} · viewport
              </span>
              <div className='flex items-center gap-1.5'>
                {current.stats.map((s) => (
                  <MonoChip key={s.label}>
                    {s.label} {s.value}
                  </MonoChip>
                ))}
              </div>
            </div>
            <div className='aspect-4/3 w-full'>
              <PipelineDemo step={active} />
            </div>
          </div>

          <Formula>{current.formula}</Formula>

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
                  index === active ? 'w-10 bg-indigo-400' : 'w-5 bg-zinc-800 hover:bg-zinc-700',
                )}
              />
            ))}
            <span className='ml-auto font-mono text-[10px] tracking-[0.14em] text-zinc-600 uppercase'>
              {paused ? 'paused' : 'auto'}
            </span>
          </div>
        </div>
      </div>
    </Section>
  );
}
