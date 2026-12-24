'use client';

import { appearOnceViewport, staggerContainer } from '@/components/landing/motion-variants';
import { Button } from '@/components/ui';
import { CanvasDto } from '@/lib/api';
import { motion } from 'framer-motion';
import { Plus, Search } from 'lucide-react';
import { ProjectCard } from './ProjectCard';

export function ProjectGrid({
  projects,
  isFiltered,
  onCreate,
  onRename,
  onDuplicate,
  onDelete,
}: {
  projects: CanvasDto[];
  isFiltered: boolean;
  onCreate: () => void;
  onRename: (id: string, title: string) => Promise<void>;
  onDuplicate: (project: CanvasDto) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  return (
    <>
      <motion.ul
        className='grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3'
        initial='hidden'
        whileInView='visible'
        viewport={appearOnceViewport}
        variants={staggerContainer(0.06)}
      >
        <li>
          <Button
            onClick={onCreate}
            className='border-guide text-muted-foreground hover:border-action hover:text-foreground flex size-full min-h-46.25 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed p-5 text-center transition-colors'
          >
            <Plus className='mb-1 size-5' />
            <strong className='text-foreground text-sm font-semibold tracking-tight'>
              New project
            </strong>
            <span className='max-w-[26ch] text-xs'>
              Start empty, or pick a shape from the examples.
            </span>
          </Button>
        </li>

        {projects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onRename={onRename}
            onDuplicate={onDuplicate}
            onDelete={onDelete}
          />
        ))}
      </motion.ul>

      {projects.length === 0 && (
        <div className='border-border mt-5 flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center'>
          <div className='border-border bg-muted/50 mb-4 flex size-12 items-center justify-center rounded border'>
            <Search className='text-muted-foreground size-5' />
          </div>
          <h3 className='text-foreground text-sm font-semibold tracking-tight'>
            {isFiltered ? 'Nothing matches that' : 'No projects yet'}
          </h3>
          <p className='text-muted-foreground mt-1 max-w-[46ch] text-xs leading-relaxed'>
            {isFiltered
              ? 'Try part of a title, or part of an equation — searching for "sin" finds every project with a sine in it.'
              : 'Your first project shows up here once you save one.'}
          </p>
        </div>
      )}
    </>
  );
}
