'use client';

import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type { ColourMode } from '@/constants/Color';
import { useCanvasStore } from '@/stores';
import { Settings, X } from 'lucide-react';

interface ISettingPanelProps {
  open: boolean;
  onClose: () => void;
  showGrid: boolean;
  onShowGridChange: (v: boolean) => void;
  showAxes: boolean;
  onShowAxesChange: (v: boolean) => void;
  thickLines: boolean;
  onThickLinesChange: (v: boolean) => void;
  colourMode: ColourMode;
  onColourModeChange: (mode: ColourMode) => void;
  mode: boolean;
}

const COLOUR_MODES: { id: ColourMode; label: string }[] = [
  { id: 'default', label: 'Default' },
  { id: 'high-contrast', label: 'High contrast' },
  { id: 'deuteranopia', label: 'Deuteranopia-safe' },
];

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
    thickLines,
    onThickLinesChange,
    colourMode,
    onColourModeChange,
    mode,
  } = props;
  const requestView = useCanvasStore((state) => state.requestView);

  if (!open) return null;

  const toggles = [
    { id: 'grid-toggle', label: 'Show grid', value: showGrid, onChange: onShowGridChange },
    { id: 'axes-toggle', label: 'Show axes', value: showAxes, onChange: onShowAxesChange },
  ];

  return (
    <aside
      aria-label='Canvas settings'
      className='border-border bg-background/95 absolute top-3 right-14 z-20 w-60 overflow-hidden rounded-lg border backdrop-blur-md'
    >
      <header className='border-border flex items-center justify-between border-b px-3 py-2.5'>
        <div className='flex items-center gap-2'>
          <Settings className='text-muted-foreground size-3.5' />
          <span className='text-muted-foreground/70 text-[10px] font-semibold tracking-[0.16em] uppercase'>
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
              <Label htmlFor={toggle.id} className='text-foreground text-xs'>
                {toggle.label}
              </Label>
              <Switch id={toggle.id} checked={toggle.value} onCheckedChange={toggle.onChange} />
            </div>
          ))}

          <div className='flex items-center justify-between gap-3'>
            <div>
              <Label htmlFor='thick-lines-toggle' className='text-foreground text-xs'>
                Thick lines
              </Label>
              <p className='text-muted-foreground/60 text-[11px]'>For a projector</p>
            </div>
            <Switch
              id='thick-lines-toggle'
              checked={thickLines}
              onCheckedChange={onThickLinesChange}
            />
          </div>
          <div className='flex items-center justify-between gap-3'>
            <div>
              <Label htmlFor='colours-select' className='text-foreground text-xs'>
                Colours
              </Label>
              <p className='text-muted-foreground/60 text-[11px]'>
                Safe mode for colourblind viewers
              </p>
            </div>
            <select
              id='colours-select'
              value={colourMode}
              onChange={(e) => onColourModeChange(e.target.value as ColourMode)}
              className='border-border bg-background text-foreground cursor-pointer rounded border px-1.5 py-1 text-xs'
            >
              {COLOUR_MODES.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </section>

        {mode && (
          <section className='flex flex-col gap-2 p-3'>
            <h2 className='text-muted-foreground/70 text-[10px] font-semibold tracking-[0.16em] uppercase'>
              Snap view
            </h2>
            <div className='grid grid-cols-3 gap-1.5'>
              {SNAP_VIEWS.map((view) => (
                <button
                  key={view.id}
                  type='button'
                  onClick={() => requestView(view.id)}
                  className='border-border text-muted-foreground hover:border-action/50 hover:bg-action/10 hover:text-action cursor-pointer rounded border py-1.5 text-xs font-medium transition-colors'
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
