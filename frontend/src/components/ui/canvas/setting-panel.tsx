'use client';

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

const SNAP_VIEWS = [
  { id: 'xy', label: 'XY' },
  { id: 'xz', label: 'XZ' },
  { id: 'yz', label: 'YZ' },
] as const;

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

  const toggles = [
    { id: 'grid-toggle', label: 'Show grid', value: showGrid, onChange: onShowGridChange },
    { id: 'axes-toggle', label: 'Show axes', value: showAxes, onChange: onShowAxesChange },
    ...(mode
      ? [
          {
            id: 'wireframe-toggle',
            label: 'Wireframe',
            value: wireframe,
            onChange: onWireframeChange,
          },
        ]
      : []),
  ];

  return (
    <aside
      aria-label='Canvas settings'
      className='border-border bg-background/95 absolute top-3 right-14 z-20 w-60 overflow-hidden rounded-lg border backdrop-blur-md'
    >
      <header className='border-border flex items-center justify-between border-b px-3 py-2.5'>
        <div className='flex items-center gap-2'>
          <Settings className='text-muted-foreground size-3.5' />
          <span className='text-muted-foreground/70 font-mono text-[10px] tracking-[0.16em] uppercase'>
            Viewport
          </span>
        </div>
        <button
          type='button'
          onClick={onClose}
          aria-label='Close settings'
          className='text-muted-foreground hover:text-foreground flex size-6 cursor-pointer items-center justify-center rounded transition-colors'
        >
          <X className='size-3.5' />
        </button>
      </header>

      <div className='divide-border divide-y'>
        <section className='flex flex-col gap-3 p-3'>
          {toggles.map((toggle) => (
            <div key={toggle.id} className='flex items-center justify-between gap-3'>
              <Label htmlFor={toggle.id} className='text-foreground font-mono text-xs'>
                {toggle.label}
              </Label>
              <Switch id={toggle.id} checked={toggle.value} onCheckedChange={toggle.onChange} />
            </div>
          ))}
        </section>

        {mode && (
          <section className='flex flex-col gap-2 p-3'>
            <h2 className='text-muted-foreground/70 font-mono text-[10px] tracking-[0.16em] uppercase'>
              Snap view
            </h2>
            <div className='grid grid-cols-3 gap-1.5'>
              {SNAP_VIEWS.map((view) => (
                <button
                  key={view.id}
                  type='button'
                  onClick={() => requestView(view.id)}
                  className='border-border text-muted-foreground cursor-pointer rounded border py-1.5 font-mono text-xs transition-colors hover:border-indigo-500/50 hover:bg-indigo-500/10 hover:text-indigo-700 dark:hover:text-indigo-300'
                >
                  {view.label}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </aside>
  );
}
