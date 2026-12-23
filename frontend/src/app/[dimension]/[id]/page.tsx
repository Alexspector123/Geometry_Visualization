'use client';

import {
  IViewportData,
  StatusScreen,
  statusActionPrimary,
  statusActionSecondary,
} from '@/components/common';
import { Button } from '@/components/ui';
import { WorkspaceShell } from '@/features/workspace/WorkspaceShell';
import { loadSavedCanvas, useWorkspacePersistence } from '@/hooks/useWorkspacePersistence';
import { ApiError, CanvasDto, canvasApi } from '@/lib/api';
import { useCanvasStore } from '@/stores';
import { notify } from '@/util';
import { useAuth } from '@clerk/nextjs';
import { debounce } from 'lodash';
import { ArrowRight, Link as LinkIcon } from 'lucide-react';
import Link from 'next/link';
import { notFound, useParams, useSearchParams } from 'next/navigation';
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

  const canvasRef = useRef(canvas);
  canvasRef.current = canvas;
  const isOwnerRef = useRef(isOwner);
  isOwnerRef.current = isOwner;

  const saveHiddenTools = useRef(
    debounce((hidden: string[]) => {
      const current = canvasRef.current;
      if (!current || !isOwnerRef.current || effectiveMode !== 'edit') return;
      getToken()
        .then((token) => {
          if (!token) return;
          return canvasApi.update(current.id, token, {
            viewport_config: { ...viewport.current, hiddenTools: hidden },
          });
        })
        .catch(() => {
          notify.error('Tool bar layout not saved', {
            description: 'Check your connection and try again.',
          });
        });
    }, 600),
  ).current;

  if (loadState === 'invalid-dimension' || loadState === 'not-found') notFound();

  if (loadState === 'forbidden') {
    return (
      <StatusScreen
        code='403'
        eyebrow='No access'
        title='You cannot edit this sheet'
        message='This sheet is view-only for you. Ask the owner to share edit access, or open your own sheet.'
        actions={
          <>
            <Link href='/2d' className={statusActionPrimary}>
              Open a sheet
              <ArrowRight className='size-4 transition-transform group-hover:translate-x-0.5' />
            </Link>
            <Link href='/library' className={statusActionSecondary}>
              Your library
            </Link>
          </>
        }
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
      onHiddenToolsChange={saveHiddenTools}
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
