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
import { useAuth, useUser } from '@clerk/nextjs';
import { Calendar, Filter, Mail, Search, SortAsc, User } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

type SortOption = 'recent' | 'alphabetical' | 'views';
type FilterOption = 'all' | '2d' | '3d' | 'geometry';

export default function LibraryPage() {
  const { user, isLoaded: isUserLoaded } = useUser();
  const { getToken } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterOption>('all');
  const [sort, setSort] = useState<SortOption>('recent');

  const [canvas, setCanvas] = useState<ICanva[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCanvas = async () => {
      try {
        const token = await getToken();
        if (!token) return;

        const res = await fetch('http://localhost:8080/api/canvas', {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (res.ok) {
          const data = await res.json();
          setCanvas(data);
        }
      } catch (error) {
        console.error('Eror in fetching data for library:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCanvas();
  }, [getToken]);

  const filteredCanvas = useMemo(() => {
    let result = canvas;

    // Use debounce in here for searching
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (canva) =>
          canva.title.toLowerCase().includes(q) ||
          canva.expressions.some((e) => e.toLowerCase().includes(q)),
      );
    }

    if (sort === 'alphabetical') {
      result = [...result].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === 'views') {
      result = [...result].sort((a, b) => b.views - a.views);
    }

    return result;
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
                ({filteredCanvas.length})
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
          {filteredCanvas.length > 0 ? (
            <div className='grid gap-5 sm:grid-cols-2 lg:grid-cols-3'>
              {filteredCanvas.map((canvas) => (
                <ProjectCard key={canvas.id} project={canvas} />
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
