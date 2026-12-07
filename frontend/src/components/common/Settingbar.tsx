'use client';

import { SaveStatus } from '@/hooks/useWorkspacePersistence';
import { cn } from '@/lib';
import { useCanvasStore } from '@/stores';
import { Activity, FolderOpen, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';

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
    <header className='border-border/60 bg-background/80 sticky top-0 z-50 w-full border-b-2 backdrop-blur-xl'>
      <div className='mx-auto flex min-h-10 max-w-screen-2xl items-center justify-between px-4 lg:px-6'>
        <div className='flex items-center gap-3'>
          <div className='border-sidebar-border border-r pr-3'>
            <FolderOpen className='size-5' />
          </div>
          <span className='text-foreground text-sm font-semibold tracking-tight'>Geost</span>
          {readOnly && (
            <span className='bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs font-medium'>
              View only
            </span>
          )}
          {saveStatus && <SaveStatusBadge status={saveStatus} isAnonymous={!!isAnonymous} />}
        </div>
        <div className='flex items-center gap-2'>
          {rightSlot}
          <div className='border-border bg-muted flex items-center rounded-lg border p-0.5'>
            <button
              onClick={() => is3D && navigateToDimension(false)}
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
              onClick={() => !is3D && navigateToDimension(true)}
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
