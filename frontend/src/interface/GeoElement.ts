import { Line } from './Line';
import { Point } from './Point';

type type = 'POINT' | 'LINE' | 'GRAPH' | 'CIRCLE' | 'OTHER';
export type subType = 'RAY' | 'VECTOR' | 'PARALLEL';

export interface GeoElement {
  id: string;
  label: string;
  definition: string;
  type: type;
  subType?: subType;
  color: string;
  isVisible: boolean;
  params: Point | Line | any;
  parents: string[];
  children: string[];
}
