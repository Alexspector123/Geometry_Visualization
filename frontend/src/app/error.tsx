'use client';

import {
  StatusScreen,
  statusActionPrimary,
  statusActionSecondary,
} from '@/components/common/StatusScreen';
import { Button } from '@/components/ui';
import { RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('app/error:', error);
  }, [error]);

  return (
    <StatusScreen
      code='500'
      eyebrow='Unexpected error'
      title='Something went wrong'
      message='This page could not finish loading. Try again, or go back to the home page.'
      detail={error.digest ? `digest ${error.digest}` : error.message || undefined}
      actions={
        <>
          <Button onClick={reset} className={statusActionPrimary}>
            <RotateCcw className='size-4' />
            Try again
          </Button>
          <Link href='/' className={statusActionSecondary}>
            Back to home
          </Link>
        </>
      }
    />
  );
}
