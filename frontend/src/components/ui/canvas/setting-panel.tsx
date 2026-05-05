'use client';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useCanvasStore } from '@/stores';
import { Settings, X } from 'lucide-react';

interface ISettingPanelProps {
  open: boolean;
  onClose: () => void;
  showGrid: boolean;
  onShowGridChange: (v: boolean) => void;
  showAxes: boolean;
  onShowAxesChange: (v: boolean) => void;
  wireframe: boolean;
  onWireframeChange: (v: boolean) => void;
  mode: boolean;
}

export function SettingPanel(props: ISettingPanelProps) {
  const {
    open,
    onClose,
    showGrid,
    onShowGridChange,
    showAxes,
    onShowAxesChange,
    wireframe,
    onWireframeChange,
    mode,
  } = props;
  const requestView = useCanvasStore((state) => state.requestView);
  if (!open) return null;

  return (
    <div className='border-border bg-toolbar/95 absolute top-3 right-3 z-10 w-56 rounded-xl border shadow-lg backdrop-blur-md'>
      <div className='border-border flex items-center justify-between border-b px-3 py-2.5'>
        <div className='flex items-center gap-2'>
          <Settings className='text-muted-foreground size-3.5' />
          <span className='text-foreground text-xs font-semibold'>Settings</span>
        </div>
        <Button
          variant='ghost'
          size='icon-sm'
          onClick={onClose}
          className='size-6'
          aria-label='Close settings'
        >
          <X className='size-3' />
        </Button>
      </div>
      <div className='flex flex-col gap-3 p-3'>
        <div className='flex items-center justify-between'>
          <Label htmlFor='grid-toggle' className='text-foreground text-xs'>
            Show Grid
          </Label>
          <Switch id='grid-toggle' checked={showGrid} onCheckedChange={onShowGridChange} />
        </div>
        <div className='flex items-center justify-between'>
          <Label htmlFor='axes-toggle' className='text-foreground text-xs'>
            Show Axes
          </Label>
          <Switch id='axes-toggle' checked={showAxes} onCheckedChange={onShowAxesChange} />
        </div>
        {mode && (
          <div className='flex items-center justify-between'>
            <Label htmlFor='wireframe-toggle' className='text-foreground text-xs'>
              Wireframe
            </Label>
            <Switch id='wireframe-toggle' checked={wireframe} onCheckedChange={onWireframeChange} />
          </div>
        )}
      </div>
      {mode && (
        <div className='mt-4 flex flex-col gap-2'>
          <p className='text-sm font-medium'>Snap View</p>
          <div className='flex gap-2'>
            <button
              className='bg-secondary hover:bg-primary rounded px-3 py-1 hover:text-white'
              onClick={() => requestView('xy')}
            >
              XY
            </button>
            <button
              className='bg-secondary hover:bg-primary rounded px-3 py-1 hover:text-white'
              onClick={() => requestView('xz')}
            >
              XZ
            </button>
            <button
              className='bg-secondary hover:bg-primary rounded px-3 py-1 hover:text-white'
              onClick={() => requestView('yz')}
            >
              YZ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
