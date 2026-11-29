import { Grid } from '@react-three/drei';
import { useMemo } from 'react';
import { useScenePalette } from '../scene-palette';
import { BOX_WORLD_SIZE, CLIP_PLANES } from './Grid3D.utils';

interface IGridPlanesProps {
  primary: number;
  secondary: number;
  s: number;
}

export function GridPlanes(props: IGridPlanesProps) {
  const { primary, secondary, s } = props;
  const palette = useScenePalette();
  const gridMaterialProps = useMemo(
    () => ({
      clippingPlanes: CLIP_PLANES,
      transparent: true,
      fadeDistance: 100,
      fadeStrength: 0,
      depthWrite: false,
    }),
    [],
  );

  return (
    <group scale={1 / s}>
      <Grid
        args={[BOX_WORLD_SIZE, BOX_WORLD_SIZE]}
        rotation={[Math.PI / 2, 0, 0]}
        sectionSize={primary * s}
        cellSize={secondary * s}
        sectionThickness={1}
        sectionColor={palette.gridSection}
        cellThickness={0.8}
        cellColor={palette.gridCell}
        infiniteGrid={false}
        {...gridMaterialProps}
      />
    </group>
  );
}
