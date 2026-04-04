type status = 'public' | 'private';

export interface ICanva {
  id: string;
  title: string;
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
