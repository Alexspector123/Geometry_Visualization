'use client';

import { useGeoStore } from '@/stores';
import { Grid2D } from './grid/Grid2D';
import { Grid3D } from './grid/Grid3D';

export interface IViewportData {
  minX: number;
  maxX?: number;
  minY: number;
  maxY?: number;
  width: number;
  height: number;
  zoom: number;
  initialSize: number;
}

export const CustomGrid = ({ viewportRef }: { viewportRef: React.RefObject<IViewportData> }) => {
  const { is3D } = useGeoStore();
  return <>{is3D ? <Grid3D /> : <Grid2D viewportRef={viewportRef} />}</>;
};
