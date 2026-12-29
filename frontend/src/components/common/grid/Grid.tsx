'use client';

import { useCanvasStore } from '@/stores';
import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { Grid2D } from './2DGrid/Grid2D';
import { Grid3D } from './3DGrid/Grid3D';

type validCommandTye = 'ZOOM' | 'HOME';

export interface IViewportData {
  minX: number;
  maxX?: number;
  minY: number;
  maxY?: number;
  minZ: number;
  maxZ?: number;
  width: number;
  height: number;
  zoom: number;
  initialSize: number;
  step: number;
  // 3D only: World position = logical position * scale
  // any 3D entity rendered directly at its logical (math) coordinates must counter-scale a
  // wrapping group by this factor to land at the right grid cell
  scale?: number;
  /// 3D only: world offset that pins the zoom pivot
  // world = offset + scale * logical
  offset?: [number, number, number];
  command?: {
    // ZOOM || HOME
    type: validCommandTye;
    value: number;
  };
}

export interface IGridStatus {
  showGrid: boolean;
  showAxes: boolean;
  thickLines?: boolean;
}

export const CustomGrid = (props: {
  viewportRef: React.RefObject<IViewportData>;
  gridStatus: IGridStatus;
}) => {
  const { viewportRef, gridStatus } = props;
  const is3D = useCanvasStore((state) => state.is3D);
  const { gl } = useThree();

  useEffect(() => {
    gl.localClippingEnabled = is3D;
  }, [is3D, gl]);

  return (
    <>
      {is3D ? (
        <Grid3D key='grid-3d-context' viewportRef={viewportRef} gridStatus={gridStatus} />
      ) : (
        <Grid2D key='grid-2d-context' viewportRef={viewportRef} gridStatus={gridStatus} />
      )}
    </>
  );
};
