'use client';

import { TechnicalGrid } from '@/components/landing';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export const statusActionPrimary =
  'group bg-action text-action-foreground inline-flex h-11 items-center gap-2 rounded-lg px-6 ' +
  'font-mono text-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:brightness-110 ' +
  'focus-visible:outline-action focus-visible:outline-2 focus-visible:outline-offset-2';

export const statusActionSecondary =
  'bg-background text-foreground/90 hover:text-action ' +
  'hover:ring-action inline-flex h-11 items-center gap-2 rounded-lg hover:ring-2 px-6 ' +
  'font-mono text-sm transition-all duration-300 ease-out hover:-translate-y-0.5 ' +
  'focus-visible:outline-action focus-visible:outline-2 focus-visible:outline-offset-2';

interface StatusScreenProps {
  code: string;
  eyebrow: string;
  title: string;
  message: string;
  detail?: string;
  actions?: ReactNode;
  className?: string;
  topSlot?: ReactNode;
}

export function StatusScreen({
  code,
  eyebrow,
  title,
  message,
  detail,
  actions,
  className,
  topSlot,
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
        {topSlot && <div className='mb-2 flex justify-center'>{topSlot}</div>}
        <p className='text-xl tracking-[0.18em] uppercase'>
          <span className='text-action'>{code} </span>
          <span className='text-foreground font-semibold'>{eyebrow}</span>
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
