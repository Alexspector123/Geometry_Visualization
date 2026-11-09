import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ICanva } from '@/interface/Canva';
import { Copy, ExternalLink, MoreVertical, Pencil, Share2, Trash2 } from 'lucide-react';
import Link from 'next/link';

export function ProjectCard(props: { project: ICanva }) {
  const { project } = props;
  return (
    <div className='group border-border bg-card hover:border-border relative flex flex-col overflow-hidden rounded-xl border transition-all duration-200 hover:shadow-lg'>
      <div
        className='relative aspect-16/10 overflow-hidden bg-linear-to-br'
        style={{
          backgroundImage: `linear-gradient(135deg, ${project.thumbnail.from}40, ${project.thumbnail.to}30)`,
        }}
      >
        <div
          className='absolute inset-0 opacity-10'
          style={{
            backgroundImage: `
            linear-gradient(0deg, transparent 24%, ${project.thumbnail.from}30 25%, ${project.thumbnail.from}30 26%, transparent 27%, transparent 74%, ${project.thumbnail.from}30 75%, ${project.thumbnail.from}30 76%, transparent 77%, transparent),
            linear-gradient(90deg, transparent 24%, ${project.thumbnail.from}30 25%, ${project.thumbnail.from}30 26%, transparent 27%, transparent 74%, ${project.thumbnail.from}30 75%, ${project.thumbnail.from}30 76%, transparent 77%, transparent)
          `,
            backgroundSize: '50px 50px',
          }}
        />

        <svg
          className='absolute inset-0 size-full'
          viewBox='0 0 200 125'
          preserveAspectRatio='none'
        >
          <path
            d='M 0 80 Q 50 30 100 60 T 200 50'
            fill='none'
            stroke={project.thumbnail.from}
            strokeWidth='2'
            opacity='0.4'
          />
          <path
            d='M 0 90 Q 60 50 120 70 T 200 65'
            fill='none'
            stroke={project.thumbnail.to}
            strokeWidth='1.5'
            opacity='0.3'
          />
        </svg>

        <div className='bg-foreground/0 group-hover:bg-foreground/5 absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-200 group-hover:opacity-100'>
          <Button size='sm' asChild className='shadow-lg'>
            <Link href='/workspace'>
              <ExternalLink className='mr-1.5 size-3.5' />
              Open Project
            </Link>
          </Button>
        </div>
      </div>
      <div className='flex flex-1 flex-col gap-2 p-4'>
        <div className='flex items-start justify-between gap-2'>
          <h3 className='text-foreground line-clamp-1 text-sm font-semibold'>{project.title}</h3>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className='text-muted-foreground hover:bg-accent shrink-0 rounded p-1 opacity-0 transition-all group-hover:opacity-100'
                aria-label='Project options'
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
          <span className='text-muted-foreground text-xs'>{project.updatedAt}</span>
        </div>
        {project.expressions.length > 0 && (
          <div className='mt-1 flex flex-wrap gap-1'>
            {project.expressions.slice(0, 2).map((expr) => (
              <span
                key={expr}
                className='bg-muted text-muted-foreground inline-block rounded px-1.5 py-0.5 font-mono text-[10px]'
              >
                {expr}
              </span>
            ))}
            {project.expressions.length > 2 && (
              <span className='bg-muted text-muted-foreground inline-block rounded px-1.5 py-0.5 text-[10px]'>
                +{project.expressions.length - 2} more
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
