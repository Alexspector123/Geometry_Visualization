export interface ICanva {
  id: string;
  title: string;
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
