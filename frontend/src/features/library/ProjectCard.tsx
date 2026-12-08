'use client';

import { MonoChip } from '@/components/landing';
import { fadeUp } from '@/components/landing/motion-variants';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { IProject } from '@/interface';
import { motion } from 'framer-motion';
import { Copy, ExternalLink, MoreVertical, Pencil, Share2, Trash2 } from 'lucide-react';
import Link from 'next/link';

export function ProjectCard({ project }: { project: IProject }) {
  return (
    <motion.div
      variants={fadeUp}
      className='group border-border bg-background hover:border-foreground/20 relative flex flex-col overflow-hidden rounded border transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg'
    >
      <div
        className='relative aspect-16/10 overflow-hidden'
        style={{
          backgroundImage: `linear-gradient(135deg, ${project.thumbnail.from}33, ${project.thumbnail.to}22)`,
        }}
      >
        <div
          aria-hidden='true'
          className='absolute inset-0 opacity-10'
          style={{
            backgroundImage:
              'linear-gradient(to right, var(--border) 1px, transparent 1px),' +
              'linear-gradient(to bottom, var(--border) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        />

        <svg
          aria-hidden='true'
          className='absolute inset-0 size-full'
          viewBox='0 0 200 125'
          preserveAspectRatio='none'
        >
          <path
            d='M 0 80 Q 50 30 100 60 T 200 50'
            fill='none'
            stroke={project.thumbnail.from}
            strokeWidth='2'
            opacity='0.5'
          />
          <path
            d='M 0 90 Q 60 50 120 70 T 200 65'
            fill='none'
            stroke={project.thumbnail.to}
            strokeWidth='1.5'
            opacity='0.4'
          />
        </svg>

        <div className='bg-background/0 group-hover:bg-background/60 absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-200 group-hover:opacity-100'>
          <Button
            size='sm'
            asChild
            className='rounded font-mono text-xs transition-all duration-200 hover:-translate-y-0.5'
          >
            <Link href='/workspace'>
              <ExternalLink className='mr-1.5 size-3.5' />
              Open project
            </Link>
          </Button>
        </div>
      </div>

      <div className='flex flex-1 flex-col gap-2 p-4'>
        <div className='flex items-start justify-between gap-2'>
          <h3 className='text-foreground line-clamp-1 text-sm font-semibold tracking-tight'>
            {project.title}
          </h3>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type='button'
                className='text-muted-foreground hover:bg-muted hover:text-foreground shrink-0 cursor-pointer rounded p-1 opacity-0 transition-all group-hover:opacity-100'
                aria-label={`Options for ${project.title}`}
              >
                <MoreVertical className='size-3.5' />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuItem>
                <Pencil className='mr-2 size-3.5' />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Copy className='mr-2 size-3.5' />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Share2 className='mr-2 size-3.5' />
                Share
              </DropdownMenuItem>
              <DropdownMenuItem className='text-destructive focus:text-destructive'>
                <Trash2 className='mr-2 size-3.5' />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className='flex items-center gap-2'>
          <MonoChip>{project.kind}</MonoChip>
          <span className='text-muted-foreground/70 font-mono text-[11px]'>
            {project.updatedAt}
          </span>
        </div>

        {project.expressions.length > 0 && (
          <div className='mt-1 flex flex-wrap gap-1'>
            {project.expressions.slice(0, 2).map((expr) => (
              <code
                key={expr}
                className='bg-muted/60 text-muted-foreground inline-block rounded px-1.5 py-0.5 font-mono text-[10px]'
              >
                {expr}
              </code>
            ))}
            {project.expressions.length > 2 && (
              <span className='text-muted-foreground/70 inline-block px-1.5 py-0.5 font-mono text-[10px]'>
                +{project.expressions.length - 2} more
              </span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
