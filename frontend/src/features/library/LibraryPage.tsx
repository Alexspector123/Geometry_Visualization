'use client';

import { Navbar } from '@/components/common/Navbar';
import { fadeUp } from '@/components/landing/motion-variants';
import { Button } from '@/components/ui';
import { readLocalDraft } from '@/hooks/useWorkspacePersistence';
import { CanvaFilter, CanvaSort } from '@/interface';
import { CanvasDto, canvasApi } from '@/lib/api';
import { notify } from '@/util';
import { useAuth, useUser } from '@clerk/nextjs';
import { motion } from 'framer-motion';
import { RotateCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ProfileHeader } from './ProfileHeader';
import { ProjectGrid } from './ProjectGrid';
import { ProjectToolbar } from './ProjectToolbar';

type LoadState = 'loading' | 'ready' | 'error';

export function LibraryPage() {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<CanvaFilter>('all');
  const [sort, setSort] = useState<CanvaSort>('recent');
  const [projects, setProjects] = useState<CanvasDto[]>([]);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const { user, isSignedIn: isUserSignedIn } = useUser();
  const [localDraft, setLocalDraft] = useState<ReturnType<typeof readLocalDraft>>(null);

  // Debounce search so every keystroke doesn't fire a request
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(id);
  }, [search]);

  const fetchList = useCallback(async () => {
    if (!isSignedIn) {
      setProjects([]);
      setLoadState('ready');
      return;
    }
    setLoadState('loading');
    try {
      const token = await getToken();
      const result = await canvasApi.list(token as string, {
        dimension: filter === 'all' ? undefined : filter,
        search: debouncedSearch || undefined,
        sort,
      });
      setProjects(result);
      setLoadState('ready');
    } catch {
      setLoadState('error');
    }
  }, [isSignedIn, filter, debouncedSearch, sort, getToken]);

  useEffect(() => {
    if (!isLoaded) return;
    let cancelled = false;
    (async () => {
      if (cancelled) return;
      await fetchList();
    })();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, fetchList]);

  // Suggestion content
  const JOIN_DATE_FORMAT: Intl.DateTimeFormatOptions = { month: 'long', year: 'numeric' };
  const joined =
    isUserSignedIn && user.createdAt
      ? new Date(user.createdAt).toLocaleDateString('en-US', JOIN_DATE_FORMAT)
      : undefined;
  // Local storage only exists on the client, so this reads after mount.
  useEffect(() => {
    if (!isLoaded || isUserSignedIn) return;
    setLocalDraft(readLocalDraft());
  }, [isLoaded, isUserSignedIn]);

  const handleRename = useCallback(
    async (id: string, title: string) => {
      const token = await getToken();
      const updated = await canvasApi.update(id, token as string, { title });
      setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
    },
    [getToken],
  );

  const handleDuplicate = useCallback(
    async (project: CanvasDto) => {
      try {
        const token = await getToken();
        const copy = await canvasApi.create(token as string, {
          title: `${project.title} (copy)`,
          dimension: project.dimension,
          viewport_config: project.viewport_config ?? {},
          state: project.state ?? [],
        });
        setProjects((prev) => [copy, ...prev]);
        notify.success('Project duplicated');
      } catch {
        notify.error('Could not duplicate project', {
          description: 'Check your connection and try again.',
        });
      }
    },
    [getToken],
  );

  const handleDelete = useCallback(
    async (id: string) => {
      const previous = projects;
      setProjects((p) => p.filter((proj) => proj.id !== id));
      try {
        const token = await getToken();
        await canvasApi.remove(id, token as string);
      } catch {
        setProjects(previous);
        notify.error('Could not delete project', {
          description: 'Check your connection and try again.',
        });
        throw new Error('delete failed');
      }
    },
    [projects, getToken],
  );

  const handleCreate = useCallback(() => {
    window.location.href = '/2d';
  }, []);

  const isFiltered = filter !== 'all' || debouncedSearch !== '';
  const shared = projects.filter((p) => p.visibility === 'PUBLIC').length;

  const stats = isSignedIn ? { total: projects.length, shared } : undefined;

  return (
    <div className='bg-background flex min-h-screen flex-col'>
      <Navbar />
      <main className='flex-1'>
        <ProfileHeader />

        <div className='mx-auto max-w-7xl px-4 py-8 lg:px-6'>
          {isUserSignedIn ? (
            <p className='text-muted-foreground mb-1.5 w-full text-sm'>
              {stats === undefined
                ? ''
                : stats.total !== 0 &&
                  `${stats.total} project${stats.total === 1 ? '' : 's'}, ${stats.shared} of them shared.` +
                    (joined ? ` Joined ${joined}.` : '')}
            </p>
          ) : (
            <p className='border-border bg-surface-raised border-l-action mb-2 w-full rounded-lg border border-l-3 px-3.5 py-3 text-sm'>
              <strong className='text-foreground font-semibold'>You are not signed in.</strong>{' '}
              <span className='text-muted-foreground'>
                {localDraft
                  ? 'The project you were last working on is kept in this browser only, so it goes away if you clear your browsing data.'
                  : 'Nothing saved yet — a project you start stays in this browser only, until you sign in.'}
              </span>
            </p>
          )}
          <motion.div
            className='mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'
            initial='hidden'
            animate='visible'
            variants={fadeUp}
          >
            <h2 className='text-foreground text-lg font-semibold tracking-tight'>
              Your projects
              <span className='text-muted-foreground/70 ml-2 text-sm font-normal'>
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

          {!isLoaded || loadState === 'loading' ? (
            <div className='text-muted-foreground py-20 text-center text-sm'>Loading…</div>
          ) : !isSignedIn ? (
            <div className='border-border rounded-lg border border-dashed py-20 text-center'>
              <p className='text-muted-foreground text-sm'>
                Sign in to keep your projects in one place, across every device.
              </p>
            </div>
          ) : loadState === 'error' ? (
            <div className='border-border flex flex-col items-center gap-3 rounded-lg border border-dashed py-20 text-center'>
              <p className='text-foreground text-sm font-medium'>Could not load your projects</p>
              <p className='text-muted-foreground max-w-[46ch] text-xs'>
                Check your connection, then try again.
              </p>
              <Button
                variant='outline'
                size='sm'
                onClick={() => void fetchList()}
                className='mt-1 rounded-lg'
              >
                <RotateCw className='size-3.5' />
                Try again
              </Button>
            </div>
          ) : (
            <ProjectGrid
              projects={projects}
              isFiltered={isFiltered}
              onCreate={handleCreate}
              onRename={handleRename}
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
            />
          )}
        </div>
      </main>
    </div>
  );
}
