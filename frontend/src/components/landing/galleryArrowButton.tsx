'use client';

import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';

export function GalleryArrowButton({
  expanded,
  onClick,
  label,
  className,
}: {
  expanded: boolean;
  onClick: () => void;
  label: string;
  className?: string;
}) {
  return (
    <Button
      type='button'
      variant='outline'
      size='icon-xs'
      onClick={onClick}
      aria-label={label}
      aria-expanded={expanded}
      className={cn(
        'hover:border-foreground/25 shrink-0 cursor-pointer rounded bg-transparent shadow-none hover:bg-transparent',
        className,
      )}
    >
      <ChevronDown
        className={cn('size-3.5 transition-transform', expanded ? 'rotate-180' : 'rotate-0')}
      />
    </Button>
  );
}
