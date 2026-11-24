import { FLOATS_PER_LEAF, FLOATS_PER_SEGMENT } from '@/constants';

export type ISegmentBuffer = Float32Array;
export type ILeafBuffer = Float32Array;

export const segmentCount = (segments: ISegmentBuffer): number =>
  Math.floor(segments.length / FLOATS_PER_SEGMENT);

export const leafCount = (leaves: ILeafBuffer): number =>
  Math.floor(leaves.length / FLOATS_PER_LEAF);
