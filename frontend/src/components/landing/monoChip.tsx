import { Badge } from '@/components/ui';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export function MonoChip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Badge
      variant='outline'
      className={cn(
        'bg-muted/50 text-muted-foreground rounded px-1.5 py-0.5 font-mono text-[10px] tracking-wide uppercase',
        className,
      )}
    >
      {children}
    </Badge>
  );
}
