'use client';

import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';
import AnimatedGrid from './AnimatedGrid';

export function HeroSection() {
  return (
    <section className='relative overflow-hidden'>
      <div className='absolute inset-0'>
        <AnimatedGrid />
        <div className='from-background/20 via-background/60 to-background absolute inset-0 bg-linear-to-b' />
      </div>
      <div className='relative mx-auto flex max-w-7xl flex-col items-center px-4 pt-24 pb-20 text-center lg:px-6 lg:pt-36 lg:pb-32'>
        <div className='border-primary/20 bg-primary/5 text-primary mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium'>
          <Sparkles className='size-3.5' />
          <span>Free and open-source math platform</span>
        </div>
        <h1 className='text-foreground max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl'>
          Visualize Mathematics <span className='text-primary'>in 2D & 3D</span>
        </h1>
        <p className='text-muted-foreground mt-6 max-w-2xl text-lg leading-relaxed text-pretty lg:text-xl'>
          An interactive graphing calculator with dynamic 2D and 3D visualization, geometry
          construction tools, and algebraic expression rendering. Built for students, educators, and
          curious minds.
        </p>
        <div className='mt-10 flex flex-wrap items-center justify-center gap-3'>
          <Button size='lg' asChild className='h-12 px-8 text-base'>
            <Link href='/workspace'>
              Start Graphing
              <ArrowRight className='ml-1 size-4' />
            </Link>
          </Button>
          <Button variant='outline' size='lg' asChild className='h-12 px-8 text-base'>
            <Link href='#features'>Explore Features</Link>
          </Button>
        </div>
        <div className='text-muted-foreground mt-12 flex items-center gap-8 text-sm'>
          <div className='flex items-center gap-2'>
            <div className='size-1.5 rounded-full bg-emerald-500' />
            2D Graphing
          </div>
          <div className='flex items-center gap-2'>
            <div className='bg-primary size-1.5 rounded-full' />
            3D Surfaces
          </div>
          <div className='flex items-center gap-2'>
            <div className='size-1.5 rounded-full bg-amber-500' />
            Geometry Tools
          </div>
        </div>
      </div>
    </section>
  );
}
