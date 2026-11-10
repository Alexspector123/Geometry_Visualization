import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export function TechnicalGrid({
  className,
  size = 48,
  fade = true,
}: {
  className?: string;
  size?: number;
  fade?: boolean;
}) {
  return (
    <div
      aria-hidden='true'
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      <div
        className='absolute inset-0'
        style={{
          backgroundImage:
            'linear-gradient(to right, rgb(39 39 42 / 0.55) 1px, transparent 1px),' +
            'linear-gradient(to bottom, rgb(39 39 42 / 0.55) 1px, transparent 1px)',
          backgroundSize: `${size}px ${size}px`,
          maskImage: fade
            ? 'radial-gradient(ellipse 80% 70% at 50% 0%, black 25%, transparent 100%)'
            : undefined,
          WebkitMaskImage: fade
            ? 'radial-gradient(ellipse 80% 70% at 50% 0%, black 25%, transparent 100%)'
            : undefined,
        }}
      />
    </div>
  );
}

export function SectionLabel({ index, children }: { index?: string; children: ReactNode }) {
  return (
    <p className='font-mono text-[11px] tracking-[0.18em] text-indigo-400/80 uppercase'>
      {index && <span className='text-zinc-600'>{index} / </span>}
      {children}
    </p>
  );
}

export function MonoChip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded border border-zinc-800 bg-zinc-900/60 px-1.5 py-0.5 font-mono text-[10px] tracking-wide text-zinc-400 uppercase',
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Formula({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <code
      className={cn(
        'block overflow-x-auto rounded border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-[12px] leading-relaxed whitespace-pre text-zinc-300',
        className,
      )}
    >
      {children}
    </code>
  );
}

export function Section({
  id,
  children,
  className,
  bordered = true,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  bordered?: boolean;
}) {
  return (
    <section
      id={id}
      className={cn(
        'relative scroll-mt-16 bg-zinc-950 py-20 lg:py-28',
        bordered && 'border-t border-zinc-800',
        className,
      )}
    >
      <div className='relative mx-auto max-w-7xl px-4 lg:px-6'>{children}</div>
    </section>
  );
}

export function SectionHeader({
  index,
  label,
  title,
  description,
  align = 'left',
  className,
}: {
  index?: string;
  label: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'left' | 'center';
  className?: string;
}) {
  return (
    <header
      className={cn(
        'mb-12 flex flex-col gap-4 lg:mb-16',
        align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl',
        className,
      )}
    >
      <SectionLabel index={index}>{label}</SectionLabel>
      <h2 className='text-2xl font-semibold tracking-tight text-balance text-zinc-100 sm:text-3xl'>
        {title}
      </h2>
      {description && (
        <p className='text-sm leading-relaxed text-pretty text-zinc-400 sm:text-base'>
          {description}
        </p>
      )}
    </header>
  );
}
