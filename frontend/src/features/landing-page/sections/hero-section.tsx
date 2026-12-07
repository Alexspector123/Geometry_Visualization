'use client';

import AnimatedGrid from '@/components/landing/AnimatedGrid';
import { fadeUp, staggerContainer } from '@/components/landing/motion-variants';
import { Button } from '@/components/ui';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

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
            Geometrical Objects
            <span className='text-muted-foreground'> Simulation</span>
          </h1>

          <p className='text-muted-foreground mt-6 max-w-xl text-base leading-relaxed text-pretty'>
            An interactive laboratory for mathematical geometry. Define an object as{' '}
            <code className='font-mono text-sm text-indigo-700 dark:text-indigo-300'>
              f(x, y, z) = 0
            </code>
            , or construct it by hand — the engine prunes, meshes and streams the result in real
            time.
          </p>

          <motion.div
            className='mt-9 flex flex-wrap items-center gap-3'
            initial='hidden'
            animate='visible'
            variants={staggerContainer(0.12, 0.5)}
          >
            <motion.div variants={fadeUp}>
              <Button
                asChild
                size='lg'
                className='group h-11 gap-2 rounded border-indigo-500/50 bg-indigo-500/15 px-6 font-mono text-sm text-indigo-700 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-indigo-500/25 dark:text-indigo-200'
              >
                <Link href='/workspace'>
                  Launch workspace
                  <ArrowRight className='size-4 transition-transform duration-400 ease-in-out group-hover:translate-x-1' />
                </Link>
              </Button>
            </motion.div>
            <motion.div variants={fadeUp}>
              <Button
                asChild
                variant='outline'
                size='lg'
                className='bg-muted/50 hover:border-foreground/25 h-11 gap-2 rounded px-6 font-mono text-sm shadow-none transition-all duration-300 ease-out hover:-translate-y-0.5'
              >
                <a href='#presets'>Browse presets</a>
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
