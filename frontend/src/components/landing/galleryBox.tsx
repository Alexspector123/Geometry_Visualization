'use client';

import { Button, Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui';
import { IPreset } from '@/features/landing-page/sections/gallery';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import Link from 'next/link';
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
    <div className='border-action bg-surface rounded-lg border-l-[3px] p-5'>
      <div className='flex items-start justify-between gap-2'>
        <h3 className='text-foreground text-sm font-semibold tracking-tight'>{name}</h3>
        <div className='flex shrink-0 items-center gap-1.5'>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant='outline'
                size='icon-xs'
                onClick={() => copy(preset)}
                aria-label={`Copy the definition of ${name}`}
                className='border-border-on-surface hover:border-foreground/25 shrink-0 rounded bg-transparent shadow-none hover:bg-transparent'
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
          <GalleryArrowButton expanded onClick={onCollapse} label={`Close ${name} details`} />
        </div>
      </div>
      <p className='text-muted-foreground mt-1 font-mono text-[10px] tracking-[0.12em] uppercase'>
        {kind}
      </p>
      <code className='border-border-on-surface bg-surface-raised text-action mt-4 block overflow-x-auto rounded-lg border px-2.5 py-2 font-mono text-[11px] leading-relaxed whitespace-nowrap'>
        {expression} = 0
      </code>
      <p className='text-muted-foreground mt-3 text-xs leading-relaxed'>{note}</p>
      <div className='mt-4 flex flex-wrap items-center gap-1.5'>
        {tags.map((tag) => (
          <span
            key={tag}
            className='border-border-on-surface bg-surface-raised text-muted-foreground rounded-lg px-1.5 py-0.5 font-mono text-[10px] tracking-wide uppercase'
          >
            {tag}
          </span>
        ))}
      </div>
      <div className='mt-4 flex flex-wrap items-center gap-4'>
        <Link
          href={workspaceHref(expression)}
          className='bg-action text-action-foreground focus-visible:outline-action inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition-all duration-200 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2'
        >
          Open in workspace
          <ArrowUpRight className='size-3' />
        </Link>
      </div>
    </div>
  );
}
