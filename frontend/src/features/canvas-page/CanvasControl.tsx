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
          variant='outline'
          onClick={() => setSettingsOpen((v) => !v)}
          aria-label='Toggle viewport settings'
          className='bg-background/85 text-muted-foreground size-7 cursor-pointer px-3 py-2 backdrop-blur-md transition-colors duration-400 ease-in-out lg:size-10'
        >
          <Settings className='size-4' />
        </Button>

        <div
          role='group'
          aria-label='Zoom'
          className='border-border bg-background/85 divide-border flex flex-col divide-y overflow-hidden rounded border backdrop-blur-md'
        >
          <Button
            variant='outline'
            onClick={() => zoomBy(ZOOM_IN_FACTOR)}
            aria-label='Zoom in'
            className='bg-background/85 text-muted-foreground size-7 cursor-pointer px-3 py-2 backdrop-blur-md transition-colors duration-400 ease-in-out lg:size-10'
          >
            <Plus className='size-4' />
          </Button>
          <Button
            variant='outline'
            onClick={() => zoomBy(ZOOM_OUT_FACTOR)}
            aria-label='Zoom out'
            className='bg-background/85 text-muted-foreground size-7 cursor-pointer px-3 py-2 backdrop-blur-md transition-colors duration-400 ease-in-out lg:size-10'
          >
            <Minus className='size-4' />
          </Button>
          <Button
            variant='outline'
            onClick={handleHome}
            aria-label='Reset view'
            className='bg-background/85 text-muted-foreground size-7 cursor-pointer px-3 py-2 backdrop-blur-md transition-colors duration-400 ease-in-out lg:size-10'
          >
            <Home className='size-4' />
          </Button>
        </div>
      </div>
    </>
  );
}
