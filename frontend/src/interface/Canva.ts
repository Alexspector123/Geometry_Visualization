export type CanvaKind = '2d' | '3d' | 'geometry';
export type CanvaFilter = 'all' | CanvaKind;
export type CanvaSort = 'recent' | 'alphabetical' | 'views';

export interface ICanva {
  id: string;
  title: string;
  kind: CanvaKind;
  updatedAt: string;
  views: number;
  isPublic: boolean;
  expressions: string[];
  thumbnail: {
    type: 'gradient';
    from: string;
    to: string;
  };
}
