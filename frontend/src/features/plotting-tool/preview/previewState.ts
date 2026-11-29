import { PreviewElement, Vec3 } from '@/interface/Tool';

export interface IPreviewState {
  spec: PreviewElement | null;
  hoverPoint: Vec3 | null;
}

export const previewState: IPreviewState = { spec: null, hoverPoint: null };
