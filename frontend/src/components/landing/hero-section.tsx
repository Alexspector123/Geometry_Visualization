'use client';

import { ArrowRight, SquareCode } from 'lucide-react';
import Link from 'next/link';
import AnimatedGrid from './AnimatedGrid';

const metrics = [
  { label: 'Solver', value: 'Rust / Wasm' },
  { label: 'Topology', value: 'Dual contouring + QEF' },
  { label: 'Pruning', value: 'Interval arithmetic' },
];

export function HeroSection() {
  return (
    <section className='relative overflow-hidden border-b border-zinc-800 bg-zinc-950'>
      <div className='absolute inset-0'>
        <AnimatedGrid />
        <div
          aria-hidden='true'
          className='absolute inset-0 bg-linear-to-b from-zinc-950/40 via-zinc-950/80 to-zinc-950'
        />
      </div>

      <div className='relative mx-auto grid max-w-7xl gap-12 px-4 pt-20 pb-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16 lg:px-6 lg:pt-28 lg:pb-28'>
        <div className='flex flex-col items-start'>
          <h1 className='mt-6 text-4xl font-semibold tracking-tight text-balance text-zinc-50 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]'>
            Simulate implicit surfaces
            <span className='text-zinc-500'> in the browser</span>
          </h1>

          <p className='mt-6 max-w-xl text-base leading-relaxed text-pretty text-zinc-400'>
            An interactive laboratory for mathematical geometry. Define an object as{' '}
            <code className='font-mono text-sm text-indigo-300'>f(x, y, z) = 0</code>, or construct
            it by hand — the engine prunes, meshes and streams the result in real time.
          </p>

          <div className='mt-9 flex flex-wrap items-center gap-3'>
            <Link
              href='/workspace'
              className='group inline-flex h-11 items-center gap-2 rounded border border-indigo-500/50 bg-indigo-500/15 px-6 font-mono text-sm text-indigo-200 transition-colors hover:bg-indigo-500/25'
            >
              Launch workspace
              <ArrowRight className='size-4 transition-transform group-hover:translate-x-0.5' />
            </Link>
            <a
              href='#presets'
              className='inline-flex h-11 items-center gap-2 rounded border border-zinc-800 bg-zinc-900/60 px-6 font-mono text-sm text-zinc-300 transition-colors hover:border-zinc-700 hover:text-zinc-100'
            >
              Browse presets
            </a>
            <a
              href='https://github.com'
              target='_blank'
              rel='noreferrer'
              className='inline-flex h-11 items-center gap-2 px-2 font-mono text-sm text-zinc-500 transition-colors hover:text-zinc-300'
            >
              <SquareCode className='size-4' />
              Source
            </a>
          </div>

          <dl className='mt-12 grid w-full grid-cols-2 gap-px overflow-hidden rounded border border-zinc-800 bg-zinc-800 sm:grid-cols-3'>
            {metrics.map((m) => (
              <div key={m.label} className='flex flex-col gap-1 bg-zinc-950/90 px-3 py-3'>
                <dt className='font-mono text-[10px] tracking-[0.16em] text-zinc-600 uppercase'>
                  {m.label}
                </dt>
                <dd className='font-mono text-[11px] leading-snug text-zinc-300'>{m.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
