import { FLOATS_PER_LEAF, FLOATS_PER_SEGMENT } from '@/constants';
import { ILeafBuffer, ISegmentBuffer } from '@/interface/GraphGeometry';
import { WasmContourer } from '../../../public/wasm/engine/engine';
import { getWasmMemory } from './wasmMemory';

// Leaf size a cell displays on screen. The quadtree subdivision stops when cell reaches 2 pixels (node.size * zoom < 2)
const TARGET_LEAF_PIXELS = 2;
const MIN_TARGET_DEPTH = 4;

const MAX_TARGET_DEPTH = 14;
// Hard cap per job (~3MB of segment data)
const MAX_SEGMENTS = 200_000;

export interface Bounds2D {
  minX: number;
  minY: number;
  initialSize: number;
}

export interface ContourResult {
  segments: ISegmentBuffer;
  leaves: ILeafBuffer;
  truncated: boolean;
}

const EMPTY_RESULT: ContourResult = {
  segments: new Float32Array(0),
  leaves: new Float32Array(0),
  truncated: false,
};

// Ensure the quadtree could divide coresponding depth based on zoom screen
export const depthForZoom = (size: number, zoom: number): number => {
  if (!(size > 0) || !(zoom > 0)) return MIN_TARGET_DEPTH;
  const depth = Math.round(Math.log2((size * zoom) / TARGET_LEAF_PIXELS));
  return Math.min(MAX_TARGET_DEPTH, Math.max(MIN_TARGET_DEPTH, depth));
};

export class Implicit2DSolver {
  private contourer: WasmContourer;

  constructor(expression: string) {
    getWasmMemory();
    this.contourer = new WasmContourer(expression);
  }

  public solve(bounds: Bounds2D, zoom: number): ContourResult {
    const depth = depthForZoom(bounds.initialSize, zoom);
    this.contourer.set_grid(bounds.minX, bounds.minY, bounds.initialSize, depth);

    const segmentCount = this.contourer.solve(MAX_SEGMENTS);
    const leafCount = this.contourer.leaf_count();
    const truncated = this.contourer.truncated();

    if (truncated) {
      console.warn(`Implicit2DSolver: budget reached at depth ${depth}, contour truncated.`);
    }
    if (segmentCount === 0 && leafCount === 0) return { ...EMPTY_RESULT, truncated };

    const buffer = getWasmMemory().buffer;
    return {
      segments: new Float32Array(
        buffer,
        this.contourer.segments_ptr(),
        segmentCount * FLOATS_PER_SEGMENT,
      ).slice(),
      leaves: new Float32Array(
        buffer,
        this.contourer.leaves_ptr(),
        leafCount * FLOATS_PER_LEAF,
      ).slice(),
      truncated,
    };
  }

  public free(): void {
    this.contourer.free();
  }
}
