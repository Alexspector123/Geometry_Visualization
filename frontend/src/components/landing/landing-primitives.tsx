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
            'linear-gradient(to right, var(--border) 1px, transparent 1px),' +
            'linear-gradient(to bottom, var(--border) 1px, transparent 1px)',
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
    <p className='font-mono text-[11px] tracking-[0.18em] text-indigo-600 uppercase dark:text-indigo-400/90'>
      {index && <span className='text-muted-foreground/70'>{index} / </span>}
      {children}
    </p>
  );
}

export function MonoChip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'border-border bg-muted/50 text-muted-foreground inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] tracking-wide uppercase',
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
        'border-border bg-background text-foreground/90 block overflow-x-auto rounded border px-3 py-2 font-mono text-[12px] leading-relaxed whitespace-pre',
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
        'bg-background relative scroll-mt-16 py-20 lg:py-28',
        bordered && 'border-border border-t',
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
      <h2 className='text-foreground text-2xl font-semibold tracking-tight text-balance sm:text-3xl'>
        {title}
      </h2>
      {description && (
        <p className='text-muted-foreground text-sm leading-relaxed text-pretty sm:text-base'>
          {description}
        </p>
      )}
    </header>
  );
}
