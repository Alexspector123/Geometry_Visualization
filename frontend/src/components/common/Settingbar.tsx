'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib';
import { useGeoStore } from '@/stores';
import { Activity, Settings } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export function Settingbar() {
  const { is3D, toggleD } = useGeoStore();
  const [showGrid, setShowGrid] = useState(true);
  const [showAxes, setShowAxes] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  return (
    <header className='border-border/60 bg-background/80 sticky top-0 z-50 w-full border-b-2 backdrop-blur-xl'>
      <div className='mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-4 lg:px-6'>
        <div className='flex items-center gap-6'>
          <Link href='/' className='flex items-center gap-2'>
            <div className='bg-primary flex size-8 items-center justify-center rounded-lg'>
              <Activity className='text-primary-foreground size-4' />
            </div>
            <span className='text-foreground text-lg font-semibold tracking-tight'>Geost</span>
          </Link>
        </div>
        <div className='flex items-center gap-2'>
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
          <Button variant='outline' size='icon' className='cursor-pointer border-none p-4'>
            <Settings />
          </Button>
        </div>
      </div>
    </header>
  );
}
