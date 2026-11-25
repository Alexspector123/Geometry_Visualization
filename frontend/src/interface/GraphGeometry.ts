import { FLOATS_PER_SEGMENT } from '@/constants';

export type ISegmentBuffer = Float32Array;

export const segmentCount = (segments: ISegmentBuffer): number =>
  Math.floor(segments.length / FLOATS_PER_SEGMENT);
