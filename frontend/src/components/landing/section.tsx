import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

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
