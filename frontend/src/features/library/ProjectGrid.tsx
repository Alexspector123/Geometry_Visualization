'use client';

import { appearOnceViewport, staggerContainer } from '@/components/landing/motion-variants';
import { ICanva } from '@/interface';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { ProjectCard } from './ProjectCard';

export function ProjectGrid({
  projects,
  onDelete,
}: {
  projects: ICanva[];
  onDelete: (id: string) => void;
}) {
  if (projects.length === 0) {
    return (
      <div className='border-border flex flex-col items-center justify-center rounded border border-dashed py-20 text-center'>
        <div className='border-border bg-muted/50 mb-4 flex size-12 items-center justify-center rounded border'>
          <Search className='text-muted-foreground size-5' />
        </div>
        <h3 className='text-foreground text-sm font-semibold tracking-tight'>No projects found</h3>
        <p className='text-muted-foreground mt-1 text-xs leading-relaxed'>
          Try a different search term or filter.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      className='grid gap-5 sm:grid-cols-2 lg:grid-cols-3'
      initial='hidden'
      whileInView='visible'
      viewport={appearOnceViewport}
      variants={staggerContainer(0.06)}
    >
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} onDelete={onDelete} />
      ))}
    </motion.div>
  );
}
