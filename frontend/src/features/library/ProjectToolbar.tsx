'use client';

import { Button, Input } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ProjectFilter, ProjectSort } from '@/interface';
import { Filter, Search, SortAsc } from 'lucide-react';

const FILTER_LABELS: Record<ProjectFilter, string> = {
  all: 'All',
  '2d': '2D',
  '3d': '3D',
  geometry: 'Geometry',
};

const SORT_LABELS: Record<ProjectSort, string> = {
  recent: 'Recent',
  alphabetical: 'Alphabetical',
  views: 'Most viewed',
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
  filter: ProjectFilter;
  onFilterChange: (value: ProjectFilter) => void;
  sort: ProjectSort;
  onSortChange: (value: ProjectSort) => void;
}) {
  return (
    <div className='flex items-center gap-2'>
      <div className='relative'>
        <Search className='text-muted-foreground absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2' />
        <Input
          placeholder='Search projects...'
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className='h-8 w-52 rounded pl-8 font-mono text-xs'
        />
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant='outline' size='sm' className='rounded font-mono text-xs'>
            <Filter className='size-3.5' />
            {FILTER_LABELS[filter]}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          {(Object.keys(FILTER_LABELS) as ProjectFilter[]).map((option) => (
            <DropdownMenuItem key={option} onClick={() => onFilterChange(option)}>
              {FILTER_LABELS[option]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant='outline' size='sm' className='rounded font-mono text-xs'>
            <SortAsc className='size-3.5' />
            {SORT_LABELS[sort]}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          {(Object.keys(SORT_LABELS) as ProjectSort[]).map((option) => (
            <DropdownMenuItem key={option} onClick={() => onSortChange(option)}>
              {SORT_LABELS[option]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
