import { MonoChip, Section, SectionLabel, TechnicalGrid } from '@/components/landing';
import { appearOnceViewport, fadeUp, staggerContainer } from '@/components/landing/motion-variants';
import { motion } from 'framer-motion';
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
  return (
    <Section id='start'>
      <TechnicalGrid size={56} />

      <div className='bg-muted/30 relative overflow-hidden rounded-lg'>
        <div className='grid gap-8 p-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-12 lg:p-12'>
          <motion.div
            initial='hidden'
            whileInView='visible'
            viewport={appearOnceViewport}
            variants={staggerContainer(0.15)}
          >
            <motion.div variants={fadeUp}>
              <SectionLabel index='06'>Start a session</SectionLabel>
              <h2 className='text-foreground mt-4 text-2xl font-semibold tracking-tight text-balance sm:text-3xl'>
                Open an empty sheet and define your first surface
              </h2>
              <p className='text-muted-foreground mt-4 max-w-xl text-sm leading-relaxed text-pretty'>
                No installation, no account required to experiment. Sign in only when you want a
                construction to persist to your library.
              </p>
            </motion.div>

            <motion.div
              className='mt-8 flex flex-wrap items-center gap-3'
              variants={staggerContainer(0.12)}
            >
              <motion.div variants={fadeUp}>
                <Link
                  href='/workspace'
                  className='group inline-flex h-11 items-center gap-2 rounded border border-indigo-500/50 bg-indigo-500/15 px-6 font-mono text-sm text-indigo-700 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-indigo-500/25 dark:text-indigo-200'
                >
                  Start graphing
                  <ArrowRight className='size-4 transition-transform group-hover:translate-x-0.5' />
                </Link>
              </motion.div>
              <motion.div variants={fadeUp}>
                <a
                  href='#presets'
                  className='border-border bg-background text-foreground/90 hover:border-foreground/25 hover:text-foreground inline-flex h-11 items-center gap-2 rounded border px-6 font-mono text-sm transition-all duration-300 ease-out hover:-translate-y-0.5'
                >
                  Start from a preset
                </a>
              </motion.div>
            </motion.div>
          </motion.div>

          <motion.ul
            className='border-border bg-border flex flex-col gap-px overflow-hidden rounded border'
            initial='hidden'
            whileInView='visible'
            viewport={appearOnceViewport}
            variants={staggerContainer(0.1)}
          >
            {artifacts.map((a) => (
              <motion.li key={a.title} variants={fadeUp}>
                <Link
                  href={a.href}
                  {...(a.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                  className='group bg-background hover:bg-muted/50 flex items-start gap-4 p-5 transition-colors'
                >
                  <span className='border-border bg-muted/50 flex size-9 shrink-0 items-center justify-center rounded border transition-colors group-hover:border-cyan-500/40'>
                    <a.icon className='text-muted-foreground size-4 transition-colors group-hover:text-cyan-600 dark:group-hover:text-cyan-400' />
                  </span>
                  <div className='min-w-0 flex-1'>
                    <div className='flex items-center gap-2'>
                      <h3 className='text-foreground text-sm font-semibold tracking-tight'>
                        {a.title}
                      </h3>
                      <MonoChip>{a.meta}</MonoChip>
                    </div>
                    <p className='text-muted-foreground mt-1.5 text-xs leading-relaxed'>
                      {a.description}
                    </p>
                  </div>
                  <ArrowRight className='text-muted-foreground/50 group-hover:text-muted-foreground mt-1 size-3.5 shrink-0 transition-colors' />
                </Link>
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </div>
    </Section>
  );
}
