'use client';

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

const toolGroups = [
  {
    category: 'Points',
    items: [
      { id: 'select' as const, icon: MousePointer2, label: 'Select' },
      { id: 'point' as const, icon: CircleDot, label: 'Point' },
      { id: 'midpoint' as const, icon: Dot, label: 'Midpoint' },
      { id: 'intersect' as const, icon: GitMerge, label: 'Intersect' },
      { id: 'extrenum' as const, icon: TrendingUp, label: 'Extremum' },
      { id: 'roots' as const, icon: FunctionSquare, label: 'Roots' },
    ],
  },
  {
    category: 'Edit',
    items: [
      { id: 'move' as const, icon: Move, label: 'Move' },
      { id: 'delete' as const, icon: Trash2, label: 'Delete' },
    ],
  },
  {
    category: 'Lines',
    items: [
      { id: 'line' as const, icon: Minus, label: 'Line' },
      { id: 'segment' as const, icon: Slash, label: 'Segment' },
      { id: 'ray' as const, icon: MoveRight, label: 'Ray' },
      { id: 'vector' as const, icon: ArrowRight, label: 'Vector' },
      { id: 'segmentLength' as const, icon: Ruler, label: 'Segment Length' },
    ],
  },
  {
    category: 'Construct',
    items: [
      { id: 'parallelLine' as const, icon: Columns2, label: 'Parallel' },
      { id: 'perpendicularLine' as const, icon: Plus, label: 'Perpendicular' },
    ],
  },
  {
    category: 'Shape',
    items: [
      { id: 'circle' as const, icon: CircleIcon, label: 'Circle' },
      { id: 'polygon' as const, icon: Pentagon, label: 'Polygon' },
    ],
  },
  {
    category: 'Measure',
    items: [
      { id: 'angle' as const, icon: CornerRightDown, label: 'Angle' },
      { id: 'distance' as const, icon: Ruler, label: 'Distance' },
    ],
  },
  {
    category: 'Transform',
    items: [
      { id: 'rotate' as const, icon: RotateCw, label: 'Rotate' },
      { id: 'reflect' as const, icon: FlipHorizontal, label: 'Reflect' },
      { id: 'translate' as const, icon: ArrowRightLeft, label: 'Translate' },
    ],
  },
];

export function Toolbar() {
  return (
    <div className='bg-toolbar flex w-full flex-col gap-4'>
      {toolGroups.map((group) => (
        <div key={group.category} className='flex flex-col gap-2'>
          <div className='w-full'>
            <h3 className='mb-1 ml-1 text-sm font-medium text-gray-600'>{group.category}</h3>
            <div className='mb-2 w-full border-b border-gray-300' />
          </div>
          <div className='flex flex-wrap items-center gap-3'>
            {group.items.map((tool) => (
              <ToolButton key={tool.id} id={tool.id} icon={tool.icon} label={tool.label} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
