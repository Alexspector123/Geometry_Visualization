'use client';

import { IPreset } from '@/features/landing-page/sections';
import { cn } from '@/lib/utils';
import { GalleryArrowButton } from './galleryArrowButton';

interface IGalleryBarProps {
  preset: IPreset;
  active: boolean;
  onExpand: () => void;
}

export function GalleryBar({ preset, active, onExpand }: IGalleryBarProps) {
  return (
    <div
      className={cn(
        'border-border bg-background flex h-full w-full items-center gap-3 rounded border px-4 transition-colors',
        active
          ? 'border-foreground/25 bg-muted/40'
          : 'hover:border-foreground/20 hover:bg-muted/20',
      )}
    >
      <div className='min-w-0 flex-1'>
        <p className='text-foreground truncate text-sm font-semibold tracking-tight'>
          {preset.name}
        </p>
        <code className='text-muted-foreground mt-0.5 block truncate font-mono text-[11px]'>
          {preset.expression} = 0
        </code>
      </div>
      <GalleryArrowButton expanded={false} onClick={onExpand} label={`Expand ${preset.name}`} />
    </div>
  );
}
