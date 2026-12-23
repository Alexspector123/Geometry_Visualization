'use client';

import { canvasApi } from '@/lib/api';
import { useGeoStore } from '@/stores/geoStore';
import { notify, notifyID } from '@/util';
import { useAuth } from '@clerk/nextjs';
import { useCallback, useEffect, useRef, useState } from 'react';

const LOCAL_DRAFT_KEY = 'geost:draft:v1';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface LocalDraft {
  dimension: '2d' | '3d';
  elements: unknown[];
  savedAt: string;
}

function serializeElements() {
  return Array.from(useGeoStore.getState().elements.values());
}

function writeLocalDraft(dimension: '2d' | '3d') {
  const draft: LocalDraft = {
    dimension,
    elements: serializeElements(),
    savedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    console.warn('Failed to write local draft to localStorage');
    notify.warning('Local draft not saved', {
      id: notifyID.localDraft,
      description: 'Browser storage is full or blocked.',
    });
  }
}

export function readLocalDraft(): LocalDraft | null {
  try {
    const raw = localStorage.getItem(LOCAL_DRAFT_KEY);
    return raw ? (JSON.parse(raw) as LocalDraft) : null;
  } catch {
    return null;
  }
}

export function clearLocalDraft() {
  try {
    localStorage.removeItem(LOCAL_DRAFT_KEY);
  } catch {
    console.warn('Failed to clear local draft from localStorage');
  }
}
// Auto save workspace state
export function useWorkspacePersistence(
  canvasId: string | null,
  mode: 'view' | 'edit',
  dimension: '2d' | '3d',
) {
  const { isSignedIn, isLoaded, getToken } = useAuth();
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const lastSavedDataRef = useRef<string>('');
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveNowRef = useRef<() => void>(() => {});

  const stopSaveTimer = useCallback(() => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
  }, []);

  const saveNow = useCallback(async () => {
    stopSaveTimer();
    if (mode !== 'edit') return;

    if (!isLoaded) return;

    const elements = serializeElements();
    const currentData = JSON.stringify(elements);

    if (currentData === lastSavedDataRef.current) {
      setHasUnsavedChanges(false);
      return;
    }

    if (!isSignedIn) {
      writeLocalDraft(dimension);
      lastSavedDataRef.current = currentData;
      setHasUnsavedChanges(false);
      setSaveStatus('saved');
      notify.dismiss(notifyID.saveError);
      return;
    }

    if (!canvasId) {
      setHasUnsavedChanges(true);
      return;
    }

    setSaveStatus('saving');
    try {
      const token = await getToken();
      if (!token) throw new Error('No auth token available');

      await canvasApi.update(canvasId, token, { state: elements as any });
      lastSavedDataRef.current = currentData;
      setHasUnsavedChanges(false);
      setSaveStatus('saved');
      notify.dismiss(notifyID.saveError);
    } catch {
      setSaveStatus('error');
      notify.error('Changes not saved', {
        id: notifyID.saveError,
        description: 'Auto-save failed. Your work is kept locally and will retry.',
      });
    }
  }, [canvasId, dimension, getToken, isSignedIn, isLoaded, mode]);

  saveNowRef.current = () => void saveNow();

  useEffect(() => {
    if (mode !== 'edit') return;

    const unsubscribe = useGeoStore.subscribe((state, prevState) => {
      if (state.elements === prevState.elements) return;

      setHasUnsavedChanges(true);
      stopSaveTimer();
      saveTimerRef.current = setTimeout(() => void saveNowRef.current(), 1200);
    });
    return () => {
      unsubscribe();
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [stopSaveTimer, mode]);

  useEffect(() => {
    if (mode !== 'edit') return;

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') saveNowRef.current();
    };

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!hasUnsavedChanges) return;
      saveNowRef.current();
      event.preventDefault();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [hasUnsavedChanges, mode]);

  return {
    saveStatus,
    hasUnsavedChanges,
    isAnonymous: !isSignedIn,
  };
}

export function loadSavedCanvas(canvas: {
  state: unknown[] | null;
  viewport_config: Record<string, any> | null;
}) {
  if (Array.isArray(canvas.state)) {
    const map = new Map(
      (canvas.state as any[]).filter((el) => el?.id).map((el) => [el.id as string, el]),
    );
    useGeoStore.setState({ elements: map });
  }
}

// Restores a locally-saved draft's elements only
export function loadLocalDraft() {
  const draft = readLocalDraft();
  if (!draft) return false;
  const map = new Map(draft.elements.filter((el: any) => el?.id).map((el: any) => [el.id, el]));
  useGeoStore.setState({ elements: map });
  return true;
}
