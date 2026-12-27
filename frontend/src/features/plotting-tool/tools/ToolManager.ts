import { CircleTool } from './CircleTool';
import { DeleteTool } from './DeleteTool';
import { IntersectTool } from './IntersectTool';
import { LineTool } from './LineTool';
import { MidpointTool } from './MidpointTool';
import { MoveTool } from './MoveTool';
import { NormalVectorTool } from './NormalVectorTool';
import { ParallelLineTool } from './ParallelLineTool';
import { PerpendicularLineTool } from './PerpendicularLineTool';
import { PointTool } from './PointTool';
import { PolygonTool } from './PolygonTool';
import { RayTool } from './RayTool';
import { SegmentTool } from './SegmentTool';
import { SelectTool } from './SelectTool';
import { VectorTool } from './VectorTool';

export const TOOL_REGISTRY = {
  select: new SelectTool(),
  point: new PointTool(),
  delete: new DeleteTool(),
  midpoint: new MidpointTool(),
  intersect: new IntersectTool(),
  line: new LineTool(),
  segment: new SegmentTool(),
  ray: new RayTool(),
  vector: new VectorTool(),
  polygon: new PolygonTool(),
  parallelLine: new ParallelLineTool(),
  perpendicularLine: new PerpendicularLineTool(),
  circle: new CircleTool(),
  move: new MoveTool(),
  normalVector: new NormalVectorTool(),
} as const;

export type ToolType = keyof typeof TOOL_REGISTRY;

export const isToolType = (tool: string): tool is ToolType => tool in TOOL_REGISTRY;

export const getToolHint = (tool: string): string | null =>
  isToolType(tool) ? TOOL_REGISTRY[tool].hint() : null;
