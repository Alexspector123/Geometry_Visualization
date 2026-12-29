import {
  ArrowRight,
  ArrowUpRight,
  Circle as CircleDot,
  CircleIcon,
  Columns2,
  Dot,
  GitMerge,
  Minus,
  MousePointer2,
  Move,
  MoveRight,
  Pentagon,
  Plus,
  Slash,
  Trash2,
} from 'lucide-react';
import { TOOL_REGISTRY, type ToolType } from './tools/ToolManager';

export const TOOL_CATEGORIES = ['Points', 'Edit', 'Lines', 'Construct', 'Shape'] as const;

export type ToolCategory = (typeof TOOL_CATEGORIES)[number];

export interface IToolPresentation {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  category: ToolCategory;
  shortcut: string;
}

export const TOOL_PRESENTATION: Record<ToolType, IToolPresentation> = {
  select: { icon: MousePointer2, label: 'Select', category: 'Points', shortcut: 's' },
  point: { icon: CircleDot, label: 'Point', category: 'Points', shortcut: 'p' },
  midpoint: { icon: Dot, label: 'Midpoint', category: 'Points', shortcut: 'm' },
  intersect: { icon: GitMerge, label: 'Intersect', category: 'Points', shortcut: 'i' },

  move: { icon: Move, label: 'Move', category: 'Edit', shortcut: 'v' },
  delete: { icon: Trash2, label: 'Delete', category: 'Edit', shortcut: 'x' },

  line: { icon: Minus, label: 'Line', category: 'Lines', shortcut: 'l' },
  segment: { icon: Slash, label: 'Segment', category: 'Lines', shortcut: 'e' },
  ray: { icon: MoveRight, label: 'Ray', category: 'Lines', shortcut: 'r' },
  vector: { icon: ArrowRight, label: 'Vector', category: 'Lines', shortcut: 'u' },

  parallelLine: { icon: Columns2, label: 'Parallel', category: 'Construct', shortcut: 'a' },
  perpendicularLine: { icon: Plus, label: 'Perpendicular', category: 'Construct', shortcut: 'd' },
  normalVector: { icon: ArrowUpRight, label: 'Normal Vector', category: 'Construct', shortcut: 'n' },

  circle: { icon: CircleIcon, label: 'Circle', category: 'Shape', shortcut: 'c' },
  polygon: { icon: Pentagon, label: 'Polygon', category: 'Shape', shortcut: 'g' },
};

export interface IToolGroup {
  category: ToolCategory;
  items: { id: ToolType; presentation: IToolPresentation }[];
}

const TOOL_IDS = Object.keys(TOOL_REGISTRY) as ToolType[];

// Built from the registry, so every button maps to a tool that can be constructed
export const TOOL_GROUPS: IToolGroup[] = TOOL_CATEGORIES.map((category) => ({
  category,
  items: TOOL_IDS.filter((id) => TOOL_PRESENTATION[id].category === category).map((id) => ({
    id,
    presentation: TOOL_PRESENTATION[id],
  })),
})).filter((group) => group.items.length > 0);

export const SHORTCUT_TO_TOOL: Record<string, ToolType> = TOOL_IDS.reduce(
  (map, id) => {
    const key = TOOL_PRESENTATION[id].shortcut.toLowerCase();
    if (!map[key]) map[key] = id;
    return map;
  },
  {} as Record<string, ToolType>,
);
