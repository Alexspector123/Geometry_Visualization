'use client';

import { SaveStatus } from '@/hooks/useWorkspacePersistence';
import { cn } from '@/lib';
import { useCanvasStore } from '@/stores';
import { Show, SignInButton, UserButton } from '@clerk/nextjs';
import { motion } from 'framer-motion';
import { FolderOpen, Loader2, Sigma } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';
import { Button } from '../ui';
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
        'text-muted-foreground flex items-center gap-1 text-xs',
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
      <div className='mx-auto flex min-h-16 max-w-screen flex-wrap items-center justify-between gap-2 px-4 py-2 sm:min-h-20 lg:px-6'>
        {/* Identity + document */}
        <div className='flex min-w-0 items-center gap-4'>
          <Link href='/' className='flex items-center gap-3' aria-label='Back to home'>
            <span className='border-border bg-muted/50 flex size-9 items-center justify-center rounded-lg border sm:size-10'>
              <Sigma className='text-action size-5' />
            </span>
          </Link>

          <div className='border-border text-muted-foreground hidden items-center gap-2 border-l pl-4 sm:flex'>
            <FolderOpen className='size-4' />
            <span className='text-sm'>untitled</span>
          </div>

          {readOnly && (
            <span className='bg-muted text-muted-foreground rounded-full px-2.5 py-1 text-xs font-medium'>
              View only
            </span>
          )}
          {saveStatus && <SaveStatusBadge status={saveStatus} isAnonymous={!!isAnonymous} />}
        </div>

        {/* Controls */}
        <div className='flex items-center gap-3'>
          {rightSlot}

          <div
            role='group'
            aria-label='Dimension'
            className='border-border bg-muted/40 relative flex items-center rounded-lg border p-1'
          >
            {MODES.map((mode) => {
              const active = mode.is3D === is3D;
              return (
                <Button
                  key={mode.id}
                  onClick={() => !active && navigateToDimension(mode.is3D)}
                  aria-pressed={active}
                  className={cn(
                    'relative z-10 cursor-pointer rounded-md border border-transparent bg-transparent px-3.5 py-1.5 text-sm font-medium transition-colors',
                    active
                      ? 'text-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-action-foreground dark:hover:bg-action-foreground',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId='dimension-pill'
                      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                      className='bg-background border-border dark:bg-action absolute inset-0 -z-10 rounded-md border'
                    />
                  )}
                  {mode.label}
                </Button>
              );
            })}
          </div>

          <ThemeButton />

          <Show when='signed-out'>
            <SignInButton>
              <Button
                variant='ghost'
                size='lg'
                className='bg-action text-action-foreground hover:text-action cursor-pointer rounded-lg px-4 font-semibold transition-all duration-300 hover:bg-transparent hover:ring-3'
              >
                Login
              </Button>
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
