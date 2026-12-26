'use client';

import type { IViewportData } from '@/components/common/grid/Grid';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type { ColourMode } from '@/constants/Color';
import { useCanvasStore } from '@/stores';
import type { IViewBoxRequest } from '@/stores/canvasStore';
import { Settings, X } from 'lucide-react';
import { useEffect, useRef, useState, type FocusEvent, type RefObject } from 'react';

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
  viewport: RefObject<IViewportData>;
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

// Bounds
const AXES = ['x', 'y', 'z'] as const;
const EDGES = ['min', 'max'] as const;
type Axis = (typeof AXES)[number];
type Edge = (typeof EDGES)[number];
type Pair = Record<Edge, string>;
type Bounds = Record<Axis, Pair>;

const emptyBounds = (): Bounds => ({
  x: { min: '', max: '' },
  y: { min: '', max: '' },
  z: { min: '', max: '' },
});

const formatBound = (value: number | undefined) =>
  value === undefined || !Number.isFinite(value) ? '' : String(Number(value.toPrecision(6)));

const readLiveBounds = (box: IViewportData): Bounds => ({
  x: { min: formatBound(box.minX), max: formatBound(box.maxX) },
  y: { min: formatBound(box.minY), max: formatBound(box.maxY) },
  z: { min: formatBound(box.minZ), max: formatBound(box.maxZ) },
});

// Returns prev untouched when nothing moved
const mergeLive = (prev: Bounds, live: Bounds, editing: Axis | null): Bounds => {
  let changed = false;
  const next = { ...prev };
  for (const axis of AXES) {
    if (axis === editing) continue;
    if (prev[axis].min !== live[axis].min || prev[axis].max !== live[axis].max) {
      next[axis] = live[axis];
      changed = true;
    }
  }
  return changed ? next : prev;
};

/// Reads a typed pair, ignoring an axis that is blank or the wrong way round
const readRange = (pair: Pair): [number, number] | undefined => {
  if (pair.min.trim() === '' || pair.max.trim() === '') return undefined;
  const min = Number(pair.min);
  const max = Number(pair.max);
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return undefined;
  return [min, max];
};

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
    viewport,
  } = props;
  const requestView = useCanvasStore((state) => state.requestView);
  const requestViewBox = useCanvasStore((state) => state.requestViewBox);

  const [bounds, setBounds] = useState<Bounds>(emptyBounds);

  // Bounds ref
  const editingRef = useRef<Axis | null>(null);
  const mirroredRef = useRef<Bounds>(emptyBounds());

  // Mirrors the live box into the fields while the panel is open
  useEffect(() => {
    if (!open || !mode) return;

    let frame = 0;
    let lastAt = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - lastAt < 100) return;
      lastAt = now;

      const box = viewport.current;
      if (!box) return;
      const live = readLiveBounds(box);
      const editing = editingRef.current;
      for (const axis of AXES) {
        if (axis !== editing) mirroredRef.current[axis] = live[axis];
      }
      setBounds((prev) => mergeLive(prev, live, editing));
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [open, mode, viewport]);

  const editBound = (axis: Axis, edge: Edge, value: string) =>
    setBounds((prev) => ({ ...prev, [axis]: { ...prev[axis], [edge]: value } }));

  const commitBound = (axis: Axis) => {
    const pair = bounds[axis];
    const mirrored = mirroredRef.current[axis];
    if (pair.min === mirrored.min && pair.max === mirrored.max) return;

    mirroredRef.current[axis] = { ...pair };
    const range = readRange(pair);
    if (!range) return;

    const box: IViewBoxRequest = {};
    box[axis] = range;
    requestViewBox(box);
  };

  const leaveBound = (axis: Axis, event: FocusEvent<HTMLInputElement>) => {
    const next = event.relatedTarget as HTMLElement | null;
    if (next?.dataset.axis === axis) return;
    commitBound(axis);
    editingRef.current = null;
  };

  if (!open) return null;

  const toggles = [
    { id: 'grid-toggle', label: 'Show grid', value: showGrid, onChange: onShowGridChange },
    { id: 'axes-toggle', label: 'Show axes', value: showAxes, onChange: onShowAxesChange },
  ];

  console.log(colourMode);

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
        <Button
          variant='ghost'
          size='icon-xs'
          onClick={onClose}
          aria-label='Close settings'
          className='text-muted-foreground hover:text-foreground -mr-1 cursor-pointer'
        >
          <X />
        </Button>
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
          <>
            <section className='flex flex-col gap-2 p-3'>
              <h2 className='text-muted-foreground/70 text-[10px] font-semibold tracking-[0.16em] uppercase'>
                Snap view
              </h2>
              <div className='grid grid-cols-3 gap-1.5'>
                {SNAP_VIEWS.map((view) => (
                  <Button
                    key={view.id}
                    variant='outline'
                    size='xs'
                    onClick={() => requestView(view.id)}
                    className='text-muted-foreground hover:border-action/50 hover:bg-action/10 hover:text-action w-full cursor-pointer'
                  >
                    {view.label}
                  </Button>
                ))}
              </div>
            </section>

            <section className='flex flex-col gap-2 p-3'>
              <div>
                <h2 className='text-muted-foreground/70 text-[10px] font-semibold tracking-[0.16em] uppercase'>
                  Bounds
                </h2>
              </div>

              {AXES.map((axis) => (
                <div key={axis} className='flex items-center gap-1.5'>
                  <Label
                    htmlFor={`bound-${axis}-min`}
                    className='text-muted-foreground w-3 text-xs uppercase'
                  >
                    {axis}
                  </Label>
                  {EDGES.map((edge) => (
                    <Input
                      key={edge}
                      id={`bound-${axis}-${edge}`}
                      data-axis={axis}
                      type='number'
                      inputMode='decimal'
                      aria-label={`${axis} ${edge}`}
                      value={bounds[axis][edge]}
                      onChange={(event) => editBound(axis, edge, event.target.value)}
                      onFocus={() => (editingRef.current = axis)}
                      onBlur={(event) => leaveBound(axis, event)}
                      onKeyDown={(event) => {
                        if (event.key !== 'Enter') return;
                        event.preventDefault();
                        commitBound(axis);
                      }}
                      className='h-7 rounded-md px-1.5 text-xs md:text-xs [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
                    />
                  ))}
                </div>
              ))}
            </section>
          </>
        )}
      </div>
    </aside>
  );
}
