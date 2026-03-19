type status = 'public' | 'private';
export type ProjectMode = '2d' | '3d' | 'geometry';

export interface ICanva {
  id: string;
  title: string;
  mode: ProjectMode;
  updatedAt: string;
  views: number;
  sharingStatus: status;
  expressions: string[];
  thumbnail: {
    type: 'gradient';
    from: string;
    to: string;
  };
}
