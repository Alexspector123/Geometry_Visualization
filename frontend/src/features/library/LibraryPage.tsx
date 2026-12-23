'use client';

import { Navbar } from '@/components/common/Navbar';
import { fadeUp } from '@/components/landing/motion-variants';
import { CanvaFilter, CanvaSort, ICanva } from '@/interface';
import { canvasApi } from '@/lib/api';
import { useAuth } from '@clerk/nextjs';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { ProfileHeader } from './ProfileHeader';
import { ProjectGrid } from './ProjectGrid';
import { ProjectToolbar } from './ProjectToolbar';

export function LibraryPage() {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<CanvaFilter>('all');
  const [sort, setSort] = useState<CanvaSort>('recent');
  const [projects, setProjects] = useState<ICanva[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Debounce search so every keystroke doesn't fire a request
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(id);
  }, [search]);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setProjects([]);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    (async () => {
      const token = await getToken();
      const result = await canvasApi.list(token as string, {
        dimension: filter === 'all' ? undefined : filter,
        search: debouncedSearch || undefined,
        sort,
      });
      if (!cancelled) {
        setProjects(result as unknown as ICanva[]);
        setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, filter, debouncedSearch, sort, getToken]);

  const handleDelete = async (id: string) => {
    const previous = projects;
    setProjects((p) => p.filter((proj) => proj.id !== id));
    try {
      const token = await getToken();
      await canvasApi.remove(id, token as string);
    } catch {
      setProjects(previous);
    }
  };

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

          {!isLoaded || isLoading ? (
            <div className='text-muted-foreground py-20 text-center text-sm'>Loading…</div>
          ) : !isSignedIn ? (
            <div className='text-muted-foreground py-20 text-center text-sm'>
              Sign in to see your saved drawings.
            </div>
          ) : (
            <ProjectGrid projects={projects} onDelete={handleDelete} />
          )}
        </div>
      </main>
    </div>
  );
}
