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
import { ICanva } from '@/interface';
import { motion } from 'framer-motion';
import { ExternalLink, MoreVertical, Share2, Trash2 } from 'lucide-react';
import Link from 'next/link';

const GRADIENT_PAIRS = [
  ['#4F46E5', '#818CF8'],
  ['#059669', '#34D399'],
  ['#D97706', '#FBBF24'],
  ['#7C3AED', '#A78BFA'],
  ['#0891B2', '#67E8F9'],
  ['#E11D48', '#FB7185'],
];

function gradientFor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  const [from, to] = GRADIENT_PAIRS[hash % GRADIENT_PAIRS.length];
  return { from, to };
}

export function ProjectCard({
  project,
  onDelete,
}: {
  project: ICanva;
  onDelete: (id: string) => void;
}) {
  const { from, to } = gradientFor(project.id);

  return (
    <motion.div
      variants={fadeUp}
      className='group border-border bg-background hover:border-foreground/20 relative flex flex-col overflow-hidden rounded border transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg'
    >
      <div
        className='relative aspect-16/10 overflow-hidden'
        style={{ backgroundImage: `linear-gradient(135deg, ${from}33, ${to}22)` }}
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
            stroke={from}
            strokeWidth='2'
            opacity='0.5'
          />
          <path
            d='M 0 90 Q 60 50 120 70 T 200 65'
            fill='none'
            stroke={to}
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
            <Link href={`/${project.dimension}/${project.id}?mode=edit`}>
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
              <DropdownMenuItem asChild>
                <Link href={`/${project.dimension}/${project.id}?mode=edit`}>
                  <Share2 className='mr-2 size-3.5' />
                  Open to share
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                className='text-destructive focus:text-destructive'
                onClick={() => onDelete(project.id)}
              >
                <Trash2 className='mr-2 size-3.5' />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className='flex items-center gap-2'>
          <MonoChip>{project.dimension.toUpperCase()}</MonoChip>
          <span className='text-muted-foreground/70 font-mono text-[11px]'>
            {new Date(project.updatedAt).toLocaleDateString()}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
