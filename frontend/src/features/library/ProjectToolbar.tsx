'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CanvaFilter, CanvaSort } from '@/interface';
import { cn } from '@/lib';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';

const FILTERS: { id: CanvaFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: '2d', label: '2D' },
  { id: '3d', label: '3D' },
];

const SORT_LABELS: Record<CanvaSort, string> = {
  recent: 'Last opened',
  alphabetical: 'Name',
};

export function ProjectToolbar({
  search,
  onSearchChange,
  filter,
  onFilterChange,
  sort,
  onSortChange,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  filter: CanvaFilter;
  onFilterChange: (value: CanvaFilter) => void;
  sort: CanvaSort;
  onSortChange: (value: CanvaSort) => void;
}) {
  return (
    <div className='flex flex-wrap items-center gap-3.5'>
      <div
        role='group'
        aria-label='Filter by kind'
        className='bg-surface border-border-on-surface inline-flex gap-1 rounded-full border p-1'
      >
        {FILTERS.map((option) => {
          const active = option.id === filter;
          return (
            <Button
              key={option.id}
              variant='ghost'
              size='sm'
              aria-pressed={active}
              onClick={() => onFilterChange(option.id)}
              className={cn(
                'relative cursor-pointer rounded-full bg-transparent font-medium',
                active
                  ? 'text-action-foreground bg-action hover:bg-action dark:hover:bg-action'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {active && (
                <motion.span
                  layoutId='library-filter-pill'
                  transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.6 }}
                  className='bg-action absolute inset-0 -z-10 rounded-full'
                />
              )}
              {option.label}
            </Button>
          );
        })}
      </div>

      <label className='text-muted-foreground flex items-center gap-2 text-sm'>
        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value as CanvaSort)}
          className='border-border bg-background text-foreground h-9 cursor-pointer rounded-lg border px-2.5 text-sm'
        >
          {(Object.keys(SORT_LABELS) as CanvaSort[]).map((option) => (
            <option key={option} value={option}>
              {SORT_LABELS[option]}
            </option>
          ))}
        </select>
      </label>

      <div className='relative ml-auto max-w-70 min-w-50 flex-1'>
        <Search className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2' />
        <Input
          type='search'
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder='Search projects or equations'
          aria-label='Search projects or equations'
          className='h-9 w-full rounded-lg pl-8 text-sm'
        />
      </div>
    </div>
  );
}
