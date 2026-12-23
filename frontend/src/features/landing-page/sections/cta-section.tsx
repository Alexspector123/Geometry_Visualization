'use client';

import { appearOnceViewport, fadeUp, staggerContainer } from '@/components/landing/motion-variants';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BookOpen, FileCode2, Library, type LucideIcon } from 'lucide-react';
import Link from 'next/link';

interface Artifact {
  icon: LucideIcon;
  title: string;
  description: string;
  href: string;
  meta: string;
  external?: boolean;
}

const artifacts: Artifact[] = [
  {
    icon: FileCode2,
    title: 'Engine notes',
    description:
      'Octree pruning, dual contouring, QEF placement and the chunk-seam invariants, written up as implementation notes.',
    href: 'https://github.com',
    meta: 'markdown',
    external: true,
  },
  {
    icon: Library,
    title: 'Your library',
    description:
      'Every sheet you save is kept per account: reopen a construction, fork it, or export the frame as an image.',
    href: '/library',
    meta: 'account',
  },
  {
    icon: BookOpen,
    title: 'Expression reference',
    description:
      'The operators and functions the parser accepts, with the exact precedence rules used by the bytecode lowering.',
    href: '/workspace',
    meta: 'in-app',
  },
];

export function CallToActionSection() {
  const reducedMotion = useReducedMotion();

  return (
    <section id='start' className='bg-background py-16 sm:py-20 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 lg:px-6'>
        <div className='bg-surface border-border-on-surface overflow-hidden rounded-lg border'>
          <div className='grid gap-8 p-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-12 lg:p-12'>
            <motion.div
              initial={reducedMotion ? false : 'hidden'}
              whileInView='visible'
              viewport={appearOnceViewport}
              variants={staggerContainer(0.12)}
            >
              <motion.div variants={fadeUp}>
                <h2 className='text-foreground text-2xl font-semibold tracking-tight text-balance sm:text-3xl'>
                  Open an empty sheet and define your first surface
                </h2>
                <p className='text-muted-foreground mt-4 max-w-xl text-sm leading-relaxed'>
                  No installation, no account required to experiment. Sign in only when you want
                  a construction to persist to your library.
                </p>
              </motion.div>

              <motion.div className='mt-8 flex flex-wrap items-center gap-5' variants={fadeUp}>
                <Link
                  href='/workspace'
                  className='group bg-action text-action-foreground focus-visible:outline-action inline-flex h-11 items-center gap-2 rounded-lg px-6 text-sm font-semibold transition-all duration-200 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2'
                >
                  Start graphing
                  <ArrowRight className='size-4 transition-transform group-hover:translate-x-1' />
                </Link>
                <a
                  href='#presets'
                  className='text-foreground decoration-guide hover:decoration-action focus-visible:outline-action text-sm font-medium underline underline-offset-[5px] focus-visible:outline-2 focus-visible:outline-offset-2'
                >
                  Start from a preset
                </a>
              </motion.div>
            </motion.div>

            <motion.ul
              className='border-border-on-surface divide-border-on-surface flex flex-col divide-y overflow-hidden rounded-lg border'
              initial={reducedMotion ? false : 'hidden'}
              whileInView='visible'
              viewport={appearOnceViewport}
              variants={staggerContainer(0.08)}
            >
              {artifacts.map((artifact) => (
                <motion.li key={artifact.title} variants={fadeUp}>
                  <Link
                    href={artifact.href}
                    {...(artifact.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                    className='group bg-surface-raised hover:bg-background focus-visible:outline-action flex items-start gap-4 p-5 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2'
                  >
                    <span className='border-border-on-surface bg-background flex size-9 shrink-0 items-center justify-center rounded-full border'>
                      <artifact.icon className='text-muted-foreground size-4' />
                    </span>
                    <div className='min-w-0 flex-1'>
                      <div className='flex items-center gap-2'>
                        <h3 className='text-foreground text-sm font-semibold tracking-tight'>
                          {artifact.title}
                        </h3>
                        <span className='text-muted-foreground font-mono text-[10px] tracking-wide uppercase'>
                          {artifact.meta}
                        </span>
                      </div>
                      <p className='text-muted-foreground mt-1.5 text-xs leading-relaxed'>
                        {artifact.description}
                      </p>
                    </div>
                    <ArrowRight className='text-muted-foreground mt-1 size-3.5 shrink-0' />
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
          </div>
        </div>
      </div>
    </section>
  );
}
