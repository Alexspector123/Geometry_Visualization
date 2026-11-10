import { ArrowRight, BookOpen, FileCode2, Library, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { MonoChip, Section, SectionLabel, TechnicalGrid } from './landing-primitives';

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

      <div className='relative overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900/40'>
        <div className='grid gap-8 p-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-12 lg:p-12'>
          <div>
            <SectionLabel index='06'>Start a session</SectionLabel>
            <h2 className='mt-4 text-2xl font-semibold tracking-tight text-balance text-zinc-50 sm:text-3xl'>
              Open an empty sheet and define your first surface
            </h2>
            <p className='mt-4 max-w-xl text-sm leading-relaxed text-pretty text-zinc-400'>
              No installation, no account required to experiment. Sign in only when you want a
              construction to persist to your library.
            </p>

            <div className='mt-8 flex flex-wrap items-center gap-3'>
              <Link
                href='/workspace'
                className='group inline-flex h-11 items-center gap-2 rounded border border-indigo-500/50 bg-indigo-500/15 px-6 font-mono text-sm text-indigo-200 transition-colors hover:bg-indigo-500/25'
              >
                Start graphing
                <ArrowRight className='size-4 transition-transform group-hover:translate-x-0.5' />
              </Link>
              <a
                href='#presets'
                className='inline-flex h-11 items-center gap-2 rounded border border-zinc-800 bg-zinc-950 px-6 font-mono text-sm text-zinc-300 transition-colors hover:border-zinc-700 hover:text-zinc-100'
              >
                Start from a preset
              </a>
            </div>

            <dl className='mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] text-zinc-500'>
              <div className='flex items-center gap-2'>
                <dt className='text-zinc-600'>runtime</dt>
                <dd className='text-zinc-300'>client-side only</dd>
              </div>
              <div className='flex items-center gap-2'>
                <dt className='text-zinc-600'>licence</dt>
                <dd className='text-zinc-300'>open source</dd>
              </div>
              <div className='flex items-center gap-2'>
                <dt className='text-zinc-600'>cost</dt>
                <dd className='text-zinc-300'>free</dd>
              </div>
            </dl>
          </div>

          <ul className='flex flex-col gap-px overflow-hidden rounded border border-zinc-800 bg-zinc-800'>
            {artifacts.map((a) => (
              <li key={a.title}>
                <Link
                  href={a.href}
                  {...(a.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                  className='group flex items-start gap-4 bg-zinc-950 p-5 transition-colors hover:bg-zinc-900/60'
                >
                  <span className='flex size-9 shrink-0 items-center justify-center rounded border border-zinc-800 bg-zinc-900 transition-colors group-hover:border-cyan-500/40'>
                    <a.icon className='size-4 text-zinc-400 transition-colors group-hover:text-cyan-400' />
                  </span>
                  <div className='min-w-0 flex-1'>
                    <div className='flex items-center gap-2'>
                      <h3 className='text-sm font-semibold tracking-tight text-zinc-100'>
                        {a.title}
                      </h3>
                      <MonoChip>{a.meta}</MonoChip>
                    </div>
                    <p className='mt-1.5 text-xs leading-relaxed text-zinc-500'>{a.description}</p>
                  </div>
                  <ArrowRight className='mt-1 size-3.5 shrink-0 text-zinc-700 transition-colors group-hover:text-zinc-400' />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
