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
    <section className='border-border bg-background relative overflow-hidden border-b'>
      <div className='absolute inset-0'>
        <AnimatedGrid />
        <div
          aria-hidden='true'
          className='from-background/40 via-background/80 to-background absolute inset-0 bg-linear-to-b'
        />
      </div>

      <div className='relative mx-auto grid max-w-7xl gap-12 px-4 pt-20 pb-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16 lg:px-6 lg:pt-28 lg:pb-28'>
        <div className='flex flex-col items-start'>
          <h1 className='text-foreground mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]'>
            Simulate implicit surfaces
            <span className='text-muted-foreground'> in the browser</span>
          </h1>

          <p className='text-muted-foreground mt-6 max-w-xl text-base leading-relaxed text-pretty'>
            An interactive laboratory for mathematical geometry. Define an object as{' '}
            <code className='font-mono text-sm text-indigo-700 dark:text-indigo-300'>
              f(x, y, z) = 0
            </code>
            , or construct it by hand — the engine prunes, meshes and streams the result in real
            time.
          </p>

          <div className='mt-9 flex flex-wrap items-center gap-3'>
            <Link
              href='/workspace'
              className='group inline-flex h-11 items-center gap-2 rounded border border-indigo-500/50 bg-indigo-500/15 px-6 font-mono text-sm text-indigo-700 transition-colors hover:bg-indigo-500/25 dark:text-indigo-200'
            >
              Launch workspace
              <ArrowRight className='size-4 transition-transform group-hover:translate-x-0.5' />
            </Link>
            <a
              href='#presets'
              className='border-border bg-muted/50 text-foreground/90 hover:border-foreground/25 hover:text-foreground inline-flex h-11 items-center gap-2 rounded border px-6 font-mono text-sm transition-colors'
            >
              Browse presets
            </a>
            <a
              href='https://github.com'
              target='_blank'
              rel='noreferrer'
              className='text-muted-foreground hover:text-foreground inline-flex h-11 items-center gap-2 px-2 font-mono text-sm transition-colors'
            >
              <SquareCode className='size-4' />
              Source
            </a>
          </div>

          <dl className='border-border bg-border mt-12 grid w-full grid-cols-2 gap-px overflow-hidden rounded border sm:grid-cols-3'>
            {metrics.map((m) => (
              <div key={m.label} className='bg-background/90 flex flex-col gap-1 px-3 py-3'>
                <dt className='text-muted-foreground/70 font-mono text-[10px] tracking-[0.16em] uppercase'>
                  {m.label}
                </dt>
                <dd className='text-foreground/90 font-mono text-[11px] leading-snug'>{m.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
