'use client';

import { IViewportData } from '@/components/common';
import { Button } from '@/components/ui';
import { WorkspaceShell } from '@/features/workspace/WorkspaceShell';
import {
  clearLocalDraft,
  loadLocalDraft,
  readLocalDraft,
  useWorkspacePersistence,
} from '@/hooks/useWorkspacePersistence';
import { canvasApi } from '@/lib/api';
import { useCanvasStore, useGeoStore } from '@/stores';
import { SignInButton, useAuth } from '@clerk/nextjs';
import { Save } from 'lucide-react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

export default function NewWorkspacePage() {
  const params = useParams<{ dimension: string }>();
  const router = useRouter();
  const { elements } = useGeoStore();
  const { is3D, setDimension } = useCanvasStore();
  const { isSignedIn, getToken } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [showAnonymousNotice, setShowAnonymousNotice] = useState(false);

  const dimension = params.dimension === '3d' ? '3d' : params.dimension === '2d' ? '2d' : null;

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

  useEffect(() => {
    if (!dimension) return;
    setDimension(dimension === '3d');

    if (useGeoStore.getState().elements.size === 0) {
      loadLocalDraft();
    }
  }, [dimension]);

  const { saveStatus, hasUnsavedChanges, isAnonymous } = useWorkspacePersistence(
    null,
    'edit',
    dimension ?? '2d',
  );

  useEffect(() => {
    if (isAnonymous && readLocalDraft()) setShowAnonymousNotice(true);
  }, [isAnonymous, saveStatus]);

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    try {
      const token = await getToken();
      const canvas = await canvasApi.create(token as string, {
        dimension: (dimension ?? '2d') as '2d' | '3d',
        viewport_config: {
          ...(viewport.current as unknown as Record<string, any>),
          colourMode: useCanvasStore.getState().colourMode,
          thickLines: useCanvasStore.getState().thickLines,
        },
        state: Array.from(elements.values()) as any,
      });
      clearLocalDraft();
      router.push(`/${dimension}/${canvas.id}?mode=edit`);
    } finally {
      setIsSaving(false);
    }
  }, [dimension, elements, getToken, router]);

  if (!dimension) notFound();

  return (
    <WorkspaceShell
      is3D={is3D}
      viewport={viewport}
      saveStatus={saveStatus}
      isAnonymous={isAnonymous}
      rightSlot={
        isSignedIn ? (
          <Button
            size='sm'
            onClick={handleSave}
            disabled={isSaving || !hasUnsavedChanges}
            className='gap-1.5'
          >
            <Save className='size-3.5' />
            {isSaving ? 'Saving…' : 'Save'}
          </Button>
        ) : (
          <SignInButton>
            <Button size='sm' variant='outline' className='gap-1.5'>
              <Save className='size-3.5' />
              Sign in to save
            </Button>
          </SignInButton>
        )
      }
      banner={
        showAnonymousNotice && (
          <div className='border-border bg-muted/60 text-muted-foreground flex items-center justify-between gap-3 border-b px-4 py-2 text-xs'>
            <span>
              You&apos;re working anonymously — this draft is only saved in this browser. Sign in to
              save it to your account and get a shareable link.
            </span>
            <button className='shrink-0 underline' onClick={() => setShowAnonymousNotice(false)}>
              Dismiss
            </button>
          </div>
        )
      }
    />
  );
}
