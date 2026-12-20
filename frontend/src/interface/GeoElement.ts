import { ICircle } from './Circle';
import { ILine } from './Line';
import { GraphDisplayMode } from './Meshing';
import { IPoint } from './Point';

type type = 'POINT' | 'LINE' | 'GRAPH' | 'CIRCLE' | 'OTHER' | 'VARIABLE' | 'ARRAY';
export type subType = 'RAY' | 'VECTOR' | 'PARALLEL' | 'PERPENDICULAR';
export type Dimension = '2D' | '3D';

export interface IGeoElement {
  id: string;
  dimension?: Dimension;
  label: string;
  definition: string;
  isImplicit?: boolean;
  expression?: string;
  type: type;
  subType?: subType;
  color: string;
  isVisible: boolean;
  params: IPoint | ILine | ICircle | any;
  parents: string[];
  children: string[];
  // GRAPH-only, 3D-only
  displayMode?: GraphDisplayMode;
}
