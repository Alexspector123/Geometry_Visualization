'use client';

import { useGeoStore } from '@/stores';
import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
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
  const is3D = useGeoStore((state) => state.is3D);
  const { gl } = useThree();

  useEffect(() => {
    gl.localClippingEnabled = is3D;
  }, [is3D, gl]);

  return (
    <>
      {is3D ? (
        <Grid3D key='grid-3d-context' viewportRef={viewportRef} />
      ) : (
        <Grid2D key='grid-2d-context' viewportRef={viewportRef} />
      )}
    </>
  );
};
