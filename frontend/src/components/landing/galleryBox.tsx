'use client';

import { Button, Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui';
import { IPreset } from '@/features/landing-page/sections';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import Link from 'next/link';
import { MonoChip } from './';
import { GalleryArrowButton } from './galleryArrowButton';

interface IGalleryBoxProps extends Pick<IPreset, 'name' | 'kind' | 'expression' | 'tags' | 'note'> {
  copied: string | null;
  copy: (preset: IPreset) => Promise<void>;
  workspaceHref: (expression: string) => string;
  onCollapse: () => void;
}

export function GalleryBox(preset: IGalleryBoxProps) {
  const { name, kind, expression, tags, note, copied, copy, workspaceHref, onCollapse } = preset;
  return (
    <div>
      <div className='flex items-start justify-between gap-2'>
        <h3 className='text-foreground text-sm font-semibold tracking-tight'>{name}</h3>
        <div className='flex shrink-0 items-center gap-1.5'>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type='button'
                variant='outline'
                size='icon-xs'
                onClick={() => copy(preset)}
                aria-label={`Copy the definition of ${name}`}
                className='hover:border-foreground/25 shrink-0 rounded bg-transparent shadow-none hover:bg-transparent'
              >
                {copied === name ? (
                  <Check className='size-3 text-emerald-600 dark:text-emerald-400' />
                ) : (
                  <Copy className='size-3' />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent className='font-mono text-xs'>
              {copied === name ? 'Copied' : 'Copy expression'}
            </TooltipContent>
          </Tooltip>
          <GalleryArrowButton expanded onClick={onCollapse} label={`Collapse ${name}`} />
        </div>
      </div>
      <p className='text-muted-foreground/70 mt-1 font-mono text-[10px] tracking-[0.12em] uppercase'>
        {kind}
      </p>
      <code className='border-border/60 bg-muted/30 mt-4 block overflow-x-auto rounded border px-2.5 py-2 font-mono text-[11px] leading-relaxed whitespace-nowrap text-indigo-600 dark:text-indigo-300/90'>
        {expression} = 0
      </code>
      <p className='text-muted-foreground mt-3 flex-1 text-xs leading-relaxed'>{note}</p>
      <div className='mt-4 flex flex-wrap items-center gap-1.5'>
        {tags.map((tag) => (
          <MonoChip key={tag}>{tag}</MonoChip>
        ))}
      </div>
      <Link
        href={workspaceHref(preset.expression)}
        className='text-muted-foreground mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] transition-colors group-hover:text-indigo-700 dark:group-hover:text-indigo-300'
      >
        Open in workspace
        <ArrowUpRight className='size-3' />
      </Link>
    </div>
  );
}
