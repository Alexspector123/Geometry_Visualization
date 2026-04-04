import { IPoint } from './Point';

export interface ICircle {
  id: string;
  p1: IPoint;
  p2: IPoint;
  a: number;
  b: number;
  r: number;
}
