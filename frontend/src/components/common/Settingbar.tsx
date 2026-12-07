'use client';

import { SaveStatus } from '@/hooks/useWorkspacePersistence';
import { cn } from '@/lib';
import { useCanvasStore } from '@/stores';
import { Show, SignInButton, UserButton } from '@clerk/nextjs';
import { FolderOpen, Loader2, Sigma } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';
import ThemeButton from './ThemeButton';

const MODES = [
  { id: '2d', label: '2D', is3D: false },
  { id: '3d', label: '3D', is3D: true },
] as const;

interface SettingbarProps {
  saveStatus?: SaveStatus;
  isAnonymous?: boolean;
  readOnly?: boolean;
  rightSlot?: ReactNode;
}

function SaveStatusBadge({ status, isAnonymous }: { status: SaveStatus; isAnonymous: boolean }) {
  if (status === 'idle') return null;

  const label =
    status === 'saving'
      ? 'Saving…'
      : status === 'error'
        ? 'Could not save'
        : isAnonymous
          ? 'Saved in this browser'
          : 'Saved';

  return (
    <span
      className={cn(
        'text-muted-foreground flex items-center gap-1 font-mono text-xs',
        status === 'error' && 'text-destructive',
      )}
    >
      {status === 'saving' && <Loader2 className='size-3 animate-spin' />}
      {label}
    </span>
  );
}

export function Settingbar({ saveStatus, isAnonymous, readOnly, rightSlot }: SettingbarProps) {
  const { is3D } = useCanvasStore();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const navigateToDimension = (target3D: boolean) => {
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length === 0) return;
    segments[0] = target3D ? '3d' : '2d';
    const qs = searchParams.toString();
    router.replace(`/${segments.join('/')}${qs ? `?${qs}` : ''}`);
  };

  return (
    <header className='border-border bg-background/85 sticky top-0 z-50 w-full border-b backdrop-blur-xl'>
      <div className='mx-auto flex min-h-12 max-w-screen-2xl flex-wrap items-center justify-between gap-2 px-3 py-1.5'>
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

          {readOnly && (
            <span className='bg-muted text-muted-foreground rounded-full px-2 py-0.5 font-mono text-xs font-medium'>
              View only
            </span>
          )}
          {saveStatus && <SaveStatusBadge status={saveStatus} isAnonymous={!!isAnonymous} />}
        </div>

        {/* Controls */}
        <div className='flex items-center gap-2'>
          {rightSlot}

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
                  onClick={() => !active && navigateToDimension(mode.is3D)}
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
