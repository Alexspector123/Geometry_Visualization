'use client';

import { Button } from '@/components/ui';
import { Compass } from 'lucide-react';
import Link from 'next/link';

interface WorkspaceErrorStateProps {
  title: string;
  message: string;
}

export function WorkspaceErrorState({ title, message }: WorkspaceErrorStateProps) {
  return (
    <div className='bg-background flex h-screen flex-col items-center justify-center gap-4 px-6 text-center'>
      <div className='bg-muted flex size-16 items-center justify-center rounded-full'>
        <Compass className='text-muted-foreground size-8' />
      </div>
      <h1 className='text-foreground text-xl font-semibold'>{title}</h1>
      <p className='text-muted-foreground max-w-sm text-sm'>{message}</p>
      <div className='flex gap-3'>
        <Button asChild variant='outline'>
          <Link href='/'>Go home</Link>
        </Button>
        <Button asChild>
          <Link href='/2d'>Open a new workspace</Link>
        </Button>
      </div>
    </div>
  );
}
