export type CanvaDimension = '2d' | '3d';
export type CanvaFilter = 'all' | CanvaDimension;
export type CanvaSort = 'recent' | 'alphabetical';
export type CanvaVisibility = 'PRIVATE' | 'PUBLIC';

export interface ICanva {
  id: string;
  title: string;
  dimension: CanvaDimension;
  visibility: CanvaVisibility;
  shareToken: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
}
