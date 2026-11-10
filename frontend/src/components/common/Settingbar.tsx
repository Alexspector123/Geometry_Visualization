'use client';

import { cn } from '@/lib';
import { useCanvasStore } from '@/stores';
import { Show, SignInButton, UserButton } from '@clerk/nextjs';
import { FolderOpen, Share2, Sigma } from 'lucide-react';
import Link from 'next/link';
import ThemeButton from './ThemeButton';

const MODES = [
  { id: '2d', label: '2D', is3D: false },
  { id: '3d', label: '3D', is3D: true },
] as const;

export function Settingbar() {
  const { is3D, toggleD } = useCanvasStore();

  return (
    <header className='border-border bg-background/85 sticky top-0 z-50 w-full border-b backdrop-blur-xl'>
      <div className='mx-auto flex min-h-12 max-w-screen-2xl flex-wrap items-center justify-between gap-2 px-3 py-1.5 lg:px-6'>
        {/* Identity + document */}
        <div className='flex min-w-0 items-center gap-3'>
          <Link href='/' className='flex items-center gap-2.5' aria-label='Back to home'>
            <span className='border-border bg-muted/50 flex size-8 items-center justify-center rounded border'>
              <Sigma className='size-4 text-indigo-600 dark:text-indigo-400' />
            </span>
            <span className='text-foreground text-sm font-semibold tracking-tight'>Geost</span>
          </Link>

          <div className='border-border text-muted-foreground hidden items-center gap-2 border-l pl-3 sm:flex'>
            <FolderOpen className='size-4' />
            <span className='font-mono text-xs'>untitled</span>
          </div>
        </div>

        {/* Controls */}
        <div className='flex items-center gap-2'>
          <div
            role='group'
            aria-label='Dimension'
            className='border-border bg-muted/40 flex items-center rounded border p-0.5'
          >
            {MODES.map((mode) => {
              const active = mode.is3D === is3D;
              return (
                <button
                  key={mode.id}
                  type='button'
                  onClick={() => mode.is3D !== is3D && toggleD()}
                  aria-pressed={active}
                  className={cn(
                    'cursor-pointer rounded-sm px-3 py-1 font-mono text-xs transition-colors',
                    active
                      ? 'bg-background text-foreground border-border border'
                      : 'text-muted-foreground hover:text-foreground border border-transparent',
                  )}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>

          <button
            type='button'
            aria-label='Share this sheet'
            className='border-border text-muted-foreground hover:text-foreground hover:border-foreground/25 flex size-8 cursor-pointer items-center justify-center rounded border transition-colors'
          >
            <Share2 className='size-4' />
          </button>

          <ThemeButton />

          <Show when='signed-out'>
            <SignInButton>
              <button
                type='button'
                className='text-muted-foreground hover:text-foreground cursor-pointer rounded px-2 py-1.5 font-mono text-xs transition-colors'
              >
                Login
              </button>
            </SignInButton>
          </Show>
          <Show when='signed-in'>
            <UserButton />
          </Show>
        </div>
      </div>
    </header>
  );
}
