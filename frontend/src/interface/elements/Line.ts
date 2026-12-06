import { IPoint } from './Point';

export interface ILine {
  id: string;
  p1: IPoint;
  p2: IPoint;
  start?: IPoint;
  end?: IPoint;
  a: number;
  b: number;
  c: number;
  isInfinite: boolean;
}
