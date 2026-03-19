import { Point } from './Point';

export interface Line {
  id: string;
  p1: Point;
  p2: Point;
  start?: Point;
  end?: Point;
  a: number;
  b: number;
  c: number;
  isInfinite: boolean;
}
