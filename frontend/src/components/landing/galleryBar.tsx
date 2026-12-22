'use client';

import { IPreset } from '@/features/landing-page/sections/gallery';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';
import { Button } from '../ui';

interface IGalleryBarProps {
  preset: IPreset;
  active: boolean;
  onExpand: () => void;
}

export function GalleryBar({ preset, active, onExpand }: IGalleryBarProps) {
  return (
    <Button
      variant='ghost'
      onClick={onExpand}
      aria-pressed={active}
      className={cn(
        'h-full w-full justify-start gap-3 rounded-lg border-l-[3px] px-4 text-left',
        active
          ? 'border-l-action bg-surface hover:bg-surface'
          : 'hover:bg-surface/60 border-l-transparent',
      )}
    >
      <div className='min-w-0 flex-1'>
        <p className='text-foreground truncate text-sm font-semibold tracking-tight'>
          {preset.name}
        </p>
        <p className='text-muted-foreground mt-0.5 truncate text-[13px]'>{preset.kind}</p>
      </div>
      <ChevronDown
        aria-hidden='true'
        className={cn(
          'text-muted-foreground size-4 shrink-0 transition-transform',
          active && 'rotate-180',
        )}
      />
    </Button>
  );
}
