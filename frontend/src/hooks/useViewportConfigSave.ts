'use client';

import type { IViewportData } from '@/components/common/grid/Grid';
import { canvasApi, type CanvasDto } from '@/lib/api';
import { notify } from '@/util';
import { useAuth } from '@clerk/nextjs';
import { useCallback, useEffect, useRef, type RefObject } from 'react';

const SAVE_DELAY_MS = 600;

export interface IViewportSettings {
  hiddenTools?: string[];
  colourMode?: string;
  thickLines?: boolean;
}

const SETTING_KEYS = ['hiddenTools', 'colourMode', 'thickLines'] as const;

export function readViewportSettings(
  config: Record<string, any> | null | undefined,
): IViewportSettings {
  const settings: IViewportSettings = {};
  if (!config) return settings;
  for (const key of SETTING_KEYS) {
    if (config[key] !== undefined) (settings as any)[key] = config[key];
  }
  return settings;
}

export function useViewportConfigSave(props: {
  canvas: CanvasDto | null;
  isOwner: boolean;
  mode: 'view' | 'edit';
  viewport: RefObject<IViewportData & { hiddenTools?: string[] }>;
}) {
  const { canvas, isOwner, mode, viewport } = props;
  const { getToken } = useAuth();

  const settingsRef = useRef<IViewportSettings>({});
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Latest-value refs so the returned callback stays stable
  const canvasRef = useRef(canvas);
  canvasRef.current = canvas;
  const isOwnerRef = useRef(isOwner);
  isOwnerRef.current = isOwner;
  const modeRef = useRef(mode);
  modeRef.current = mode;

  // Seeds the accumulator from what the server already holds
  useEffect(() => {
    if (!canvas?.viewport_config) return;
    settingsRef.current = {
      ...readViewportSettings(canvas.viewport_config),
      ...settingsRef.current,
    };
  }, [canvas]);

  const persistViewportConfig = useCallback(async () => {
    timerRef.current = null;
    const current = canvasRef.current;
    if (!current || !isOwnerRef.current || modeRef.current !== 'edit') return;

    try {
      const token = await getToken();
      if (!token) return;
      await canvasApi.update(current.id, token, {
        viewport_config: { ...viewport.current, ...settingsRef.current },
      });
    } catch {
      notify.error('Viewport settings not saved', {
        description: 'Check your connection and try again.',
      });
    }
  }, [getToken, viewport]);

  const saveViewportConfig = useCallback(
    (patch: IViewportSettings) => {
      settingsRef.current = { ...settingsRef.current, ...patch };
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(persistViewportConfig, SAVE_DELAY_MS);
    },
    [persistViewportConfig],
  );

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  return { saveViewportConfig };
}
