'use client';

import { HeroFigure } from '@/components/landing/hero-figure';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

export function HeroSection() {
  return (
    <section className='bg-background relative'>
      <div className='mx-auto grid max-w-7xl items-center gap-11 px-4 py-14 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16 lg:px-6 lg:py-20'>
        <div>
          <h1 className='text-foreground text-[2.5rem] leading-[1.02] font-bold tracking-[-0.042em] sm:text-6xl lg:text-[3.75rem]'>
            Equations you can move.
          </h1>

          <p className='text-muted-foreground mt-5 max-w-[54ch] text-base leading-relaxed sm:text-[1.0625rem]'>
            Geost draws geometry, calculus and 3D surfaces in your browser. Type an equation or
            build a shape by hand, then pull it around and watch the maths keep up.
          </p>

          <div className='mt-7 flex flex-wrap items-center gap-5'>
            <Link
              href='/workspace'
              className='group bg-action text-action-foreground inline-flex h-12 items-center gap-2 rounded-[var(--radius)] px-6 text-[0.9375rem] font-semibold transition-all duration-200 ease-out hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--action)]'
            >
              Start drawing
              <ArrowRight className='size-4 transition-transform duration-300 group-hover:translate-x-1' />
            </Link>
            <Link
              href='/2d'
              className='text-foreground decoration-guide hover:decoration-action text-[0.9375rem] font-medium underline underline-offset-[5px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--action)]'
            >
              Open an example
            </Link>
          </div>

          <p className='text-muted-foreground mt-5 text-sm'>
            Free, nothing to install, and no account needed to try it.
          </p>
        </div>

        <figure className='bg-background border-border text-foreground m-0 flex h-[340px] flex-col overflow-hidden rounded-[var(--radius-lg)] border sm:h-[400px] lg:h-[440px]'>
          <HeroFigure />
          <figcaption className='text-muted-foreground px-4 pb-4 text-[0.8125rem]'>
            Drag to rotate, or use the arrow keys. Pick another shape above.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
