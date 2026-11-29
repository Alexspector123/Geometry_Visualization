import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';
import { SectionLabel } from './sectionLabel';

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
