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

export default function WorkspaceError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('workspace/error:', error);
  }, [error]);

  return (
    <StatusScreen
      code='500'
      eyebrow='Workspace error'
      title='The workspace stopped working'
      message='The renderer or the solver failed. Your last saved work is safe. Reload the workspace to get it back.'
      detail={error.digest ? `digest ${error.digest}` : error.message || undefined}
      actions={
        <>
          <Button onClick={reset} className={statusActionPrimary}>
            <RotateCcw className='size-4' />
            Reload workspace
          </Button>
          <Link href='/library' className={statusActionSecondary}>
            Your library
          </Link>
        </>
      }
    />
  );
}
