'use client';

import { ScrollArea } from '@/components/ui';
import { GeometryTool, useToolStore } from '@/stores/toolStore';
import {
  ArrowRight,
  ArrowRightLeft,
  Circle as CircleDot,
  CircleIcon,
  Columns2,
  CornerRightDown,
  Dot,
  FlipHorizontal,
  FunctionSquare,
  GitMerge,
  Minus,
  MousePointer2,
  Move,
  MoveRight,
  Pentagon,
  Plus,
  RotateCw,
  Ruler,
  Slash,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { ToolButton } from './ToolButton';

interface IToolItem {
  id: GeometryTool;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}

interface IToolGroup {
  category: string;
  items: IToolItem[];
}

const toolGroups: IToolGroup[] = [
  {
    category: 'Points',
    items: [
      { id: 'select', icon: MousePointer2, label: 'Select' },
      { id: 'point', icon: CircleDot, label: 'Point' },
      { id: 'midpoint', icon: Dot, label: 'Midpoint' },
      { id: 'intersect', icon: GitMerge, label: 'Intersect' },
      { id: 'extrenum', icon: TrendingUp, label: 'Extremum' },
      { id: 'roots', icon: FunctionSquare, label: 'Roots' },
    ],
  },
  {
    category: 'Edit',
    items: [
      { id: 'move', icon: Move, label: 'Move' },
      { id: 'delete', icon: Trash2, label: 'Delete' },
    ],
  },
  {
    category: 'Lines',
    items: [
      { id: 'line', icon: Minus, label: 'Line' },
      { id: 'segment', icon: Slash, label: 'Segment' },
      { id: 'ray', icon: MoveRight, label: 'Ray' },
      { id: 'vector', icon: ArrowRight, label: 'Vector' },
      { id: 'segmentLength', icon: Ruler, label: 'Segment Length' },
    ],
  },
  {
    category: 'Construct',
    items: [
      { id: 'parallelLine', icon: Columns2, label: 'Parallel' },
      { id: 'perpendicularLine', icon: Plus, label: 'Perpendicular' },
    ],
  },
  {
    category: 'Shape',
    items: [
      { id: 'circle', icon: CircleIcon, label: 'Circle' },
      { id: 'polygon', icon: Pentagon, label: 'Polygon' },
    ],
  },
  {
    category: 'Measure',
    items: [
      { id: 'angle', icon: CornerRightDown, label: 'Angle' },
      { id: 'distance', icon: Ruler, label: 'Distance' },
    ],
  },
  {
    category: 'Transform',
    items: [
      { id: 'rotate', icon: RotateCw, label: 'Rotate' },
      { id: 'reflect', icon: FlipHorizontal, label: 'Reflect' },
      { id: 'translate', icon: ArrowRightLeft, label: 'Translate' },
    ],
  },
];

export function Toolbar() {
  const activeTool = useToolStore((state) => state.activeTool);

  const activeLabel = toolGroups
    .flatMap((group) => group.items)
    .find((item) => item.id === activeTool)?.label;

  return (
    <div className='flex h-full flex-col'>
      <ScrollArea className='min-h-0 flex-1'>
        <div className='flex flex-col'>
          {toolGroups.map((group) => (
            <section key={group.category} className='border-border border-b p-3 last:border-b-0'>
              <h3 className='text-muted-foreground/70 mb-2.5 font-mono text-[10px] tracking-[0.16em] uppercase'>
                {group.category}
              </h3>
              <ul className='grid grid-cols-4 gap-2'>
                {group.items.map((tool) => (
                  <li key={tool.id}>
                    <ToolButton id={tool.id} icon={tool.icon} label={tool.label} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </ScrollArea>

      <footer className='border-border text-muted-foreground shrink-0 border-t px-3 py-2 font-mono text-[11px]'>
        <span className='text-muted-foreground/70 tracking-[0.14em] uppercase'>active</span>{' '}
        <span className='text-foreground/90'>{activeLabel ?? activeTool}</span>
      </footer>
    </div>
  );
}
