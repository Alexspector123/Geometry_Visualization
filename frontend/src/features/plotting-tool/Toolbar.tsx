'use client';

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui';
import { Tooltip } from '@/components/ui/tooltip';
import { cn } from '@/lib';
import { GeometryTool, useToolStore } from '@/stores/toolStore';
import {
  ArrowRight,
  ArrowRightLeft,
  ChevronDown,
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
  RotateCcw,
  RotateCw,
  Ruler,
  Slash,
  Trash2,
  TrendingUp,
} from 'lucide-react';

const basicTools = [
  { id: 'select' as const, icon: MousePointer2, label: 'Select' },
  { id: 'move' as const, icon: Move, label: 'Move' },
  { id: 'delete' as const, icon: Trash2, label: 'Delete' },

  { id: 'point' as const, icon: CircleDot, label: 'Point' },
  { id: 'midpoint' as const, icon: Dot, label: 'Midpoint' },

  { id: 'line' as const, icon: Minus, label: 'Line' },
  { id: 'segment' as const, icon: Slash, label: 'Segment' },
  { id: 'segmentLength' as const, icon: Ruler, label: 'Segment Length' },
  { id: 'ray' as const, icon: MoveRight, label: 'Ray' },
  { id: 'vector' as const, icon: ArrowRight, label: 'Vector' },

  { id: 'parallelLine' as const, icon: Columns2, label: 'Parallel Line' },
  { id: 'perpendicularLine' as const, icon: Plus, label: 'Perpendicular Line' },

  { id: 'circle' as const, icon: CircleIcon, label: 'Circle' },
  { id: 'polygon' as const, icon: Pentagon, label: 'Polygon' },

  { id: 'angle' as const, icon: CornerRightDown, label: 'Angle' },
  { id: 'distance' as const, icon: Ruler, label: 'Distance' },

  { id: 'intersect' as const, icon: GitMerge, label: 'Intersect' },
  { id: 'extrenum' as const, icon: TrendingUp, label: 'Extremum' },
  { id: 'roots' as const, icon: FunctionSquare, label: 'Roots' },

  { id: 'rotate' as const, icon: RotateCw, label: 'Rotate' },
  { id: 'reflect' as const, icon: FlipHorizontal, label: 'Reflect' },
  { id: 'translate' as const, icon: ArrowRightLeft, label: 'Translate' },
];

const transformTools = [
  { id: 'rotate' as const, icon: RotateCcw, label: 'Rotate' },
  { id: 'reflect' as const, icon: FlipHorizontal, label: 'Reflect' },
  { id: 'translate' as const, icon: Move, label: 'Translate' },
];

function ToolButton({
  id,
  icon: Icon,
  label,
}: {
  id: GeometryTool;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  const { activeTool, setActiveTool } = useToolStore();
  const isActive = activeTool === id;
  return (
    <Tooltip>
      <div key={id} className='flex flex-col items-center gap-1.5'>
        <Button
          onClick={() => setActiveTool(id)}
          className={cn(
            'flex size-10 items-center justify-center rounded-lg transition-all',
            isActive
              ? 'scale-105 bg-blue-500 text-white shadow-md'
              : 'text-muted-foreground hover:bg-slate-100 hover:text-black',
          )}
          aria-label={label}
        >
          <Icon className='size-6' />
        </Button>

        <span
          className={cn(
            'text-[10px] font-semibold tracking-wider uppercase transition-colors',
            isActive ? 'text-blue-600' : 'text-slate-400',
          )}
        >
          {label}
        </span>
      </div>
    </Tooltip>
  );
}

export function Toolbar() {
  return (
    <div className='bg-toolbar flex flex-wrap items-center gap-3 px-2 py-1'>
      {basicTools.map((tool) => (
        <ToolButton key={tool.id} id={tool.id} icon={tool.icon} label={tool.label} />
      ))}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className='text-toolbar-foreground hover:bg-accent flex items-center gap-0.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors'>
            Transform
            <ChevronDown className='size-3' />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='start'>
          {transformTools.map((tool) => (
            <DropdownMenuItem key={tool.id} className='bg-accent'>
              <tool.icon className='mr-2 size-4' />
              {tool.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
