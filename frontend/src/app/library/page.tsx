'use client';

import { Navbar } from '@/components/common/Navbar';
import { Input } from '@/components/ui';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ProjectCard } from '@/features/library/ProjectCard';
import { ICanva } from '@/interface/Canva';
import { Calendar, Filter, Mail, Search, SortAsc, User } from 'lucide-react';
import { useMemo, useState } from 'react';

type SortOption = 'recent' | 'alphabetical' | 'views';
type FilterOption = 'all' | '2d' | '3d' | 'geometry';

const mockProjects: ICanva[] = [
  {
    id: '1',
    title: 'Trigonometric Functions',
    mode: '2d',
    updatedAt: '2 hours ago',
    views: 42,
    sharingStatus: 'public',
    expressions: ['sin(x)', 'cos(x)', 'tan(x)'],
    thumbnail: { type: 'gradient', from: '#4F46E5', to: '#818CF8' },
  },
  {
    id: '2',
    title: '3D Surface Plot',
    mode: '3d',
    updatedAt: '1 day ago',
    views: 18,
    sharingStatus: 'public',
    expressions: ['z = sin(x) * cos(y)'],
    thumbnail: { type: 'gradient', from: '#059669', to: '#34D399' },
  },
  {
    id: '3',
    title: 'Quadratic Exploration',
    mode: '2d',
    updatedAt: '3 days ago',
    views: 65,
    sharingStatus: 'public',
    expressions: ['x^2', 'x^2 + 2x + 1', '-x^2 + 4'],
    thumbnail: { type: 'gradient', from: '#D97706', to: '#FBBF24' },
  },
  {
    id: '4',
    title: 'Circle Constructions',
    mode: 'geometry',
    updatedAt: '5 days ago',
    views: 23,
    sharingStatus: 'private',
    expressions: [],
    thumbnail: { type: 'gradient', from: '#E11D48', to: '#FB7185' },
  },
  {
    id: '5',
    title: 'Parametric Curves',
    mode: '2d',
    updatedAt: '1 week ago',
    views: 31,
    sharingStatus: 'private',
    expressions: ['sin(2t)', 'cos(3t)'],
    thumbnail: { type: 'gradient', from: '#7C3AED', to: '#A78BFA' },
  },
  {
    id: '6',
    title: 'Vector Fields',
    mode: '3d',
    updatedAt: '2 weeks ago',
    views: 12,
    sharingStatus: 'private',
    expressions: ['z = x^2 + y^2'],
    thumbnail: { type: 'gradient', from: '#0891B2', to: '#67E8F9' },
  },
];

export default function LibraryPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterOption>('all');
  const [sort, setSort] = useState<SortOption>('recent');

  const filteredProjects = useMemo(() => {
    let projects = mockProjects;

    if (filter !== 'all') {
      projects = projects.filter((p) => p.mode === filter);
    }

    // Use debounce in here for searching
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      projects = projects.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.expressions.some((e) => e.toLowerCase().includes(q)),
      );
    }

    if (sort === 'alphabetical') {
      projects = [...projects].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === 'views') {
      projects = [...projects].sort((a, b) => b.views - a.views);
    }

    return projects;
  }, [searchQuery, filter, sort]);

  return (
    <div className='bg-background flex min-h-screen flex-col'>
      <Navbar />
      <main className='flex-1'>
        <div className='border-border bg-muted/30 border-b'>
          <div className='mx-auto flex max-w-7xl items-center gap-6 px-4 py-8 lg:px-6'>
            <div className='bg-primary/10 flex size-16 items-center justify-center rounded-full'>
              <User className='text-primary size-7' />
            </div>
            <div className='flex flex-col gap-1'>
              <h1 className='text-foreground text-xl font-bold'>Alex Spector</h1>
              <div className='text-muted-foreground flex items-center gap-4 text-sm'>
                <span className='flex items-center gap-1.5'>
                  <Mail className='size-3.5' />
                  alexspector8766@gmail.com
                </span>
                <span className='flex items-center gap-1.5'>
                  <Calendar className='size-3.5' />
                  Joined March 2026
                </span>
              </div>
            </div>
            <div className='ml-auto'>
              <Button variant='outline' size='lg' className='cursor-pointer'>
                Edit Profile
              </Button>
            </div>
          </div>
        </div>

        {/* Projects Section */}
        <div className='mx-auto max-w-7xl px-4 py-8 lg:px-6'>
          <div className='mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
            <h2 className='text-foreground text-lg font-semibold'>
              Saved Drawings
              <span className='text-muted-foreground ml-2 text-sm font-normal'>
                ({filteredProjects.length})
              </span>
            </h2>
            <div className='flex items-center gap-2'>
              <div className='relative'>
                <Search className='text-muted-foreground absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2' />
                <Input
                  placeholder='Search projects...'
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className='h-8 w-52 pl-8 text-sm'
                />
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant='outline' size='sm' className='gap-1.5'>
                    <Filter className='size-3.5' />
                    {filter === 'all' ? 'All' : filter.toUpperCase()}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align='end'>
                  <DropdownMenuItem onClick={() => setFilter('all')}>All</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilter('2d')}>2D</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilter('3d')}>3D</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilter('geometry')}>
                    Geometry
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant='outline' size='sm' className='gap-1.5'>
                    <SortAsc className='size-3.5' />
                    Sort
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align='end'>
                  <DropdownMenuItem onClick={() => setSort('recent')}>Recent</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSort('alphabetical')}>
                    Alphabetical
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSort('views')}>Most Viewed</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          {filteredProjects.length > 0 ? (
            <div className='grid gap-5 sm:grid-cols-2 lg:grid-cols-3'>
              {filteredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <div className='flex flex-col items-center justify-center py-20 text-center'>
              <div className='bg-muted mb-4 flex size-14 items-center justify-center rounded-xl'>
                <Search className='text-muted-foreground size-6' />
              </div>
              <h3 className='text-foreground text-base font-semibold'>No projects found</h3>
              <p className='text-muted-foreground mt-1 text-sm'>
                Try adjusting your search or filter criteria.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
