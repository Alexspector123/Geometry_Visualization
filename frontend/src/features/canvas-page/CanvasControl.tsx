import { IViewportData } from '@/components/common';
import { Button } from '@/components/ui/button';
import { Home, Minus, Plus, Settings } from 'lucide-react';

export function CanvasControl({
  setSettingsOpen,
  viewport,
}: {
  setSettingsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  viewport: React.RefObject<IViewportData>;
}) {
  const handleZoomIn = () => {
    const currentZoom = viewport.current.zoom || 40;
    viewport.current.command = {
      type: 'ZOOM',
      value: currentZoom * 1.4,
    };
  };
  const handleZoomOut = () => {
    const currentZoom = viewport.current.zoom || 40;
    viewport.current.command = {
      type: 'ZOOM',
      value: currentZoom * 0.5,
    };
  };
  const handleHome = () => {
    viewport.current.command = {
      type: 'HOME',
      value: 40,
    };
  };
  return (
    <div className='absolute top-2 right-4 flex flex-col gap-2'>
      <Button
        variant='secondary'
        size='icon'
        className='bg-background/90 cursor-pointer shadow-md'
        onClick={() => setSettingsOpen((v) => !v)}
      >
        <Settings className='h-5 w-5' />
      </Button>

      <div className='bg-background/90 flex flex-col overflow-hidden rounded-md border shadow-md'>
        <Button
          onClick={handleZoomIn}
          variant='ghost'
          size='icon'
          className='cursor-pointer rounded-none border-b'
        >
          <Plus className='h-4 w-4' />
        </Button>
        <Button
          onClick={handleZoomOut}
          variant='ghost'
          size='icon'
          className='cursor-pointer rounded-none border-b'
        >
          <Minus className='h-4 w-4' />
        </Button>
      </div>

      <Button
        onClick={handleHome}
        variant='ghost'
        size='icon'
        className='bg-background/90 cursor-pointer shadow-md'
      >
        <Home className='h-4 w-4' />
      </Button>
    </div>
  );
}
