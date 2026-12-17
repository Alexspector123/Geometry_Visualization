'use client';

import { IViewportData } from '@/components/common';
import { Button } from '@/components/ui';
import { Home, Minus, Plus, Settings } from 'lucide-react';

const ZOOM_IN_FACTOR = 1.4;
const ZOOM_OUT_FACTOR = 0.5;

export function CanvasControl({
  setSettingsOpen,
  viewport,
}: {
  setSettingsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  viewport: React.RefObject<IViewportData>;
}) {
  const zoomBy = (factor: number) => {
    viewport.current.command = {
      type: 'ZOOM',
      value: (viewport.current.zoom || 0) * factor,
    };
  };

  const handleHome = () => {
    viewport.current.command = { type: 'HOME', value: 0 };
  };

  return (
    <>
      <div className='absolute top-3 right-3 z-20 flex flex-col items-end gap-2'>
        <Button
          type='button'
          onClick={() => setSettingsOpen((v) => !v)}
          aria-label='Toggle viewport settings'
          className='border-border bg-background/85 text-muted-foreground hover:text-foreground hover:border-foreground/25 flex size-8 cursor-pointer items-center justify-center rounded border backdrop-blur-md transition-colors'
        >
          <Settings className='size-4' />
        </Button>

        <div
          role='group'
          aria-label='Zoom'
          className='border-border bg-background/85 divide-border flex flex-col divide-y overflow-hidden rounded border backdrop-blur-md'
        >
          <Button
            type='button'
            onClick={() => zoomBy(ZOOM_IN_FACTOR)}
            aria-label='Zoom in'
            className='text-muted-foreground hover:text-foreground hover:bg-muted/50 flex size-8 cursor-pointer items-center justify-center transition-colors'
          >
            <Plus className='size-4' />
          </Button>
          <Button
            type='button'
            onClick={() => zoomBy(ZOOM_OUT_FACTOR)}
            aria-label='Zoom out'
            className='text-muted-foreground hover:text-foreground hover:bg-muted/50 flex size-8 cursor-pointer items-center justify-center transition-colors'
          >
            <Minus className='size-4' />
          </Button>
          <Button
            type='button'
            onClick={handleHome}
            aria-label='Reset view'
            className='text-muted-foreground hover:text-foreground hover:bg-muted/50 flex size-8 cursor-pointer items-center justify-center transition-colors'
          >
            <Home className='size-4' />
          </Button>
        </div>
      </div>
    </>
  );
}
