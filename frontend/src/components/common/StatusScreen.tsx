'use client';

import { TechnicalGrid } from '@/components/landing';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export const statusActionPrimary =
  'group inline-flex h-11 items-center gap-2 rounded border border-indigo-500/50 ' +
  'bg-indigo-500/15 px-6 font-mono text-sm text-indigo-700 transition-all duration-300 ' +
  'ease-out hover:-translate-y-0.5 hover:bg-indigo-500/25 dark:text-indigo-200';

export const statusActionSecondary =
  'border-border bg-background text-foreground/90 hover:border-foreground/25 ' +
  'hover:text-foreground inline-flex h-11 items-center gap-2 rounded border px-6 ' +
  'font-mono text-sm transition-all duration-300 ease-out hover:-translate-y-0.5';

interface StatusScreenProps {
  code: string;
  eyebrow: string;
  title: string;
  message: string;
  detail?: string;
  actions?: ReactNode;
  className?: string;
}

export function StatusScreen({
  code,
  eyebrow,
  title,
  message,
  detail,
  actions,
  className,
}: StatusScreenProps) {
  return (
    <div
      className={cn(
        'bg-background relative flex min-h-screen items-center justify-center px-4 py-20 lg:px-6',
        className,
      )}
    >
      <TechnicalGrid size={56} />

      <div className='relative w-full max-w-xl'>
        <p className='font-mono text-[11px] tracking-[0.18em] text-indigo-600 uppercase dark:text-indigo-400/90'>
          <span className='text-muted-foreground/70'>{code} / </span>
          {eyebrow}
        </p>

        <h1 className='text-foreground mt-4 text-2xl font-semibold tracking-tight text-balance sm:text-3xl'>
          {title}
        </h1>

        <p className='text-muted-foreground mt-4 text-sm leading-relaxed text-pretty'>{message}</p>

        {detail && (
          <pre className='border-border bg-muted/40 text-muted-foreground mt-6 overflow-x-auto rounded border px-3 py-2 font-mono text-[11px] leading-relaxed'>
            {detail}
          </pre>
        )}

        {actions && <div className='mt-8 flex flex-wrap items-center gap-3'>{actions}</div>}
      </div>
    </div>
  );
}
