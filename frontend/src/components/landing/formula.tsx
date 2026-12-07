import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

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
