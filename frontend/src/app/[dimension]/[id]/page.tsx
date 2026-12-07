'use client';

import { IViewportData } from '@/components/common';
import { WorkspaceErrorState } from '@/components/common/WorkspaceErrorState';
import { Button } from '@/components/ui';
import { WorkspaceShell } from '@/features/workspace/WorkspaceShell';
import { loadSavedCanvas, useWorkspacePersistence } from '@/hooks/useWorkspacePersistence';
import { ApiError, CanvasDto, canvasApi } from '@/lib/api';
import { useCanvasStore } from '@/stores';
import { notify } from '@/util';
import { useAuth } from '@clerk/nextjs';
import { Link as LinkIcon } from 'lucide-react';
import { useParams, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

type LoadState = 'loading' | 'ready' | 'not-found' | 'invalid-dimension' | 'forbidden';

export default function SavedWorkspacePage() {
  const params = useParams<{ dimension: string; id: string }>();
  const searchParams = useSearchParams();
  const { getToken, isSignedIn, isLoaded, userId } = useAuth();

  const { is3D, setDimension } = useCanvasStore();
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [canvas, setCanvas] = useState<CanvasDto | null>(null);

  const dimension = params.dimension;
  const requestedMode = searchParams.get('mode') === 'edit' ? 'edit' : 'view';
  const shareToken = searchParams.get('token') ?? undefined;

  const viewport = useRef<IViewportData>({
    minX: -10,
    maxX: 10,
    minY: -10,
    maxY: 10,
    minZ: -10,
    width: 20,
    height: 20,
    zoom: 40,
    initialSize: 20,
    step: 1,
  });

  const isValidDimension = dimension === '2d' || dimension === '3d';

  useEffect(() => {
    if (!isValidDimension) return;
    setDimension(dimension === '3d');
  }, [dimension, isValidDimension, setDimension]);

  useEffect(() => {
    if (!isValidDimension) {
      setLoadState('invalid-dimension');
      return;
    }

    if (!isLoaded) return;

    let cancelled = false;
    (async () => {
      try {
        const authToken = isSignedIn ? await getToken() : null;
        const result = await canvasApi.get(params.id, {
          mode: requestedMode,
          token: shareToken,
          authToken,
        });
        if (cancelled) return;
        setCanvas(result);
        loadSavedCanvas(result);
        if (result.viewport_config) {
          viewport.current = { ...viewport.current, ...result.viewport_config };
        }
        setLoadState('ready');
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 403) {
          setLoadState('forbidden');
        } else {
          setLoadState('not-found');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [params.id, isValidDimension, isLoaded]);

  const effectiveMode: 'view' | 'edit' = requestedMode;
  const isOwner = !!canvas && canvas.userId === userId;

  const handleShare = useCallback(async () => {
    if (!canvas) return;
    try {
      const token = await getToken();
      const result = await canvasApi.share(canvas.id, token as string);
      const url = `${window.location.origin}/${dimension}/${canvas.id}?mode=view&token=${result.shareToken}`;
      await navigator.clipboard.writeText(url);
      setCanvas(result);
      notify.success('Share link copied', {
        description: 'Anyone with the link can view this sheet.',
      });
    } catch {
      notify.error('Could not create share link', {
        description: 'Check your connection and try again.',
      });
    }
  }, [canvas, dimension, getToken]);

  const { saveStatus, isAnonymous } = useWorkspacePersistence(
    loadState === 'ready' ? params.id : null,
    effectiveMode,
    dimension === '3d' ? '3d' : '2d',
  );

  if (loadState === 'invalid-dimension') {
    return (
      <WorkspaceErrorState
        title="That workspace doesn't exist"
        message="The link you followed doesn't point to a valid 2D or 3D workspace."
      />
    );
  }
  if (loadState === 'forbidden') {
    return (
      <WorkspaceErrorState
        title="You can't edit this one"
        message='This workspace is view-only for you. Ask the owner to share edit access, or open your own workspace.'
      />
    );
  }
  if (loadState === 'not-found') {
    return (
      <WorkspaceErrorState
        title="We couldn't find that workspace"
        message='It may have been deleted, made private, or the link is incorrect.'
      />
    );
  }
  if (loadState === 'loading') {
    return <div className='bg-background h-screen' />;
  }

  return (
    <WorkspaceShell
      is3D={is3D}
      viewport={viewport}
      readOnly={effectiveMode !== 'edit'}
      saveStatus={saveStatus}
      isAnonymous={isAnonymous}
      rightSlot={
        isOwner ? (
          <Button variant='outline' size='sm' onClick={handleShare} className='gap-1.5'>
            <LinkIcon className='size-3.5' />
            Share
          </Button>
        ) : null
      }
    />
  );
}
