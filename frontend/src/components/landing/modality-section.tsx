'use client';

import { cn } from '@/lib/utils';
import { Compass, Keyboard, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { Formula, MonoChip, Section, SectionHeader } from './landing-primitives';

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
        <div className='flex flex-col gap-4'>
          {modalities.map((m) => {
            const isActive = m.id === active;
            return (
              <button
                key={m.id}
                type='button'
                onClick={() => setActive(m.id)}
                aria-pressed={isActive}
                className={cn(
                  'cursor-pointer rounded border p-5 text-left transition-colors',
                  isActive
                    ? 'border-zinc-700 bg-zinc-900/70'
                    : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700/70 hover:bg-zinc-900/40',
                )}
              >
                <div className='flex items-start gap-4'>
                  <span
                    className={cn(
                      'flex size-10 shrink-0 items-center justify-center rounded border',
                      isActive
                        ? m.accent === 'indigo'
                          ? 'border-indigo-500/40 bg-indigo-500/10'
                          : 'border-cyan-500/40 bg-cyan-500/10'
                        : 'border-zinc-800 bg-zinc-900',
                    )}
                  >
                    <m.icon
                      className={cn(
                        'size-4',
                        isActive
                          ? m.accent === 'indigo'
                            ? 'text-indigo-400'
                            : 'text-cyan-400'
                          : 'text-zinc-500',
                      )}
                    />
                  </span>
                  <div className='min-w-0'>
                    <p className='font-mono text-[10px] tracking-[0.16em] text-zinc-600 uppercase'>
                      {m.subtitle}
                    </p>
                    <h3
                      className={cn(
                        'mt-1 text-sm font-semibold tracking-tight',
                        isActive ? 'text-zinc-100' : 'text-zinc-300',
                      )}
                    >
                      {m.title}
                    </h3>
                    <p className='mt-2 text-xs leading-relaxed text-zinc-500'>{m.blurb}</p>
                    <div className='mt-3 flex flex-wrap gap-1.5'>
                      {m.affordances.map((a) => (
                        <MonoChip key={a}>{a}</MonoChip>
                      ))}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Trace panel */}
        <div className='flex flex-col rounded border border-zinc-800 bg-zinc-950'>
          <div className='flex items-center justify-between border-b border-zinc-800 px-4 py-2.5'>
            <span className='font-mono text-[11px] tracking-wide text-zinc-500'>
              {current.id === 'symbolic' ? 'parse → prune → mesh' : 'construct → constrain → infer'}
            </span>
            <MonoChip>{current.id}</MonoChip>
          </div>

          <ol className='flex-1 divide-y divide-zinc-900'>
            {current.trace.map((row, i) => (
              <li key={row.label} className='flex items-baseline gap-4 px-4 py-3'>
                <span className='w-8 shrink-0 font-mono text-[10px] text-zinc-700'>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className='w-20 shrink-0 font-mono text-[10px] tracking-[0.14em] text-zinc-500 uppercase'>
                  {row.label}
                </span>
                <span className='min-w-0 flex-1 font-mono text-[11px] leading-relaxed wrap-break-word text-zinc-300'>
                  {row.value}
                </span>
              </li>
            ))}
          </ol>

          <div className='border-t border-zinc-800 p-4'>
            <Formula>
              {current.id === 'symbolic'
                ? 'S = { p ∈ R³ : F(p) = 0 }      // declared'
                : 'S = { p ∈ R³ : F(p) = 0 }      // inferred'}
            </Formula>
          </div>
        </div>
      </div>
    </Section>
  );
}
