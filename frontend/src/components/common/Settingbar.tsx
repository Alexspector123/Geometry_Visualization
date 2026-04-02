'use client';

import { cn } from '@/lib';
import { useCanvasStore } from '@/stores';
import { Activity, FolderOpen, SquareArrowOutUpRight } from 'lucide-react';
import Link from 'next/link';

export function Settingbar() {
  const { is3D, toggleD } = useCanvasStore();
  return (
    <header className='border-border/60 bg-background/80 sticky top-0 z-50 w-full border-b-2 backdrop-blur-xl'>
      <div className='mx-auto flex min-h-10 max-w-screen-2xl items-center justify-between px-4 lg:px-6'>
        <div className='flex items-center gap-3'>
          <div className='border-sidebar-border border-r pr-3'>
            <FolderOpen className='size-5' />
          </div>
          <span className='text-foreground text-sm font-semibold tracking-tight'>Geost</span>
        </div>
        <div className='flex items-center gap-2'>
          <div>
            <SquareArrowOutUpRight className='size-5 cursor-pointer' />
          </div>
          <div className='border-border bg-muted flex items-center rounded-lg border p-0.5'>
            <button
              onClick={() => is3D && toggleD()}
              className={cn(
                'rounded-md px-3 py-1 text-xs font-semibold transition-all',
                is3D
                  ? 'text-muted-foreground hover:text-foreground'
                  : 'bg-background text-foreground shadow-sm',
              )}
            >
              2D
            </button>
            <button
              onClick={() => !is3D && toggleD()}
              className={cn(
                'rounded-md px-3 py-1 text-xs font-semibold transition-all',
                is3D
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              3D
            </button>
          </div>
          <Link href='/' className='flex items-center gap-2'>
            <div className='bg-primary flex size-8 items-center justify-center rounded-lg'>
              <Activity className='text-primary-foreground size-4' />
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
