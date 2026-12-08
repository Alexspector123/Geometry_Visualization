'use client';

import { Navbar } from '@/components/common/Navbar';
import { fadeUp } from '@/components/landing/motion-variants';
import { CanvaFilter, CanvaSort, ICanva } from '@/interface';
import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { ProfileHeader } from './ProfileHeader';
import { ProjectGrid } from './ProjectGrid';
import { ProjectToolbar } from './ProjectToolbar';

const mockProjects: ICanva[] = [
  {
    id: '1',
    title: 'Trigonometric Functions',
    kind: '2d',
    updatedAt: '2 hours ago',
    views: 42,
    isPublic: true,
    expressions: ['sin(x)', 'cos(x)', 'tan(x)'],
    thumbnail: { type: 'gradient', from: '#4F46E5', to: '#818CF8' },
  },
  {
    id: '2',
    title: '3D Surface Plot',
    kind: '3d',
    updatedAt: '1 day ago',
    views: 18,
    isPublic: true,
    expressions: ['z = sin(x) * cos(y)'],
    thumbnail: { type: 'gradient', from: '#059669', to: '#34D399' },
  },
  {
    id: '3',
    title: 'Quadratic Exploration',
    kind: '2d',
    updatedAt: '3 days ago',
    views: 65,
    isPublic: true,
    expressions: ['x^2', 'x^2 + 2x + 1', '-x^2 + 4'],
    thumbnail: { type: 'gradient', from: '#D97706', to: '#FBBF24' },
  },
  {
    id: '4',
    title: 'Circle Constructions',
    kind: 'geometry',
    updatedAt: '5 days ago',
    views: 23,
    isPublic: true,
    expressions: [],
    thumbnail: { type: 'gradient', from: '#E11D48', to: '#FB7185' },
  },
  {
    id: '5',
    title: 'Parametric Curves',
    kind: '2d',
    updatedAt: '1 week ago',
    views: 31,
    isPublic: true,
    expressions: ['sin(2t)', 'cos(3t)'],
    thumbnail: { type: 'gradient', from: '#7C3AED', to: '#A78BFA' },
  },
  {
    id: '6',
    title: 'Vector Fields',
    kind: '3d',
    updatedAt: '2 weeks ago',
    views: 12,
    isPublic: true,
    expressions: ['z = x^2 + y^2'],
    thumbnail: { type: 'gradient', from: '#0891B2', to: '#67E8F9' },
  },
];

export function LibraryPage() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<CanvaFilter>('all');
  const [sort, setSort] = useState<CanvaSort>('recent');

  const projects = useMemo(() => {
    let result = mockProjects;

    if (filter !== 'all') {
      result = result.filter((p) => p.kind === filter);
    }

    // TODO: debounce once this reads from a real API instead of an in-memory array.
    if (search) {
      const query = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.expressions.some((e) => e.toLowerCase().includes(query)),
      );
    }

    if (sort === 'alphabetical') {
      result = [...result].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === 'views') {
      result = [...result].sort((a, b) => b.views - a.views);
    }

    return result;
  }, [search, filter, sort]);

  return (
    <div className='bg-background flex min-h-screen flex-col'>
      <Navbar />
      <main className='flex-1'>
        <ProfileHeader />

        <div className='mx-auto max-w-7xl px-4 py-8 lg:px-6'>
          <motion.div
            className='mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'
            initial='hidden'
            animate='visible'
            variants={fadeUp}
          >
            <h2 className='text-foreground text-lg font-semibold tracking-tight'>
              Saved drawings
              <span className='text-muted-foreground/70 ml-2 font-mono text-sm font-normal'>
                ({projects.length})
              </span>
            </h2>
            <ProjectToolbar
              search={search}
              onSearchChange={setSearch}
              filter={filter}
              onFilterChange={setFilter}
              sort={sort}
              onSortChange={setSort}
            />
          </motion.div>

          <ProjectGrid projects={projects} />
        </div>
      </main>
    </div>
  );
}
