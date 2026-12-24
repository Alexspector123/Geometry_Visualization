import { Grid } from '@react-three/drei';
import { useMemo } from 'react';
import { useScenePalette } from '../scene-palette';
import { BOX_WORLD_SIZE, CLIP_PLANES } from './utils';

interface IGridPlanesProps {
  primary: number;
  secondary: number;
  scale: number;
  thick?: boolean;
}

export function GridPlanes(props: IGridPlanesProps) {
  const { primary, secondary, scale, thick } = props;
  const lineScale = thick ? 2 : 1;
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
    <group scale={1 / scale}>
      <Grid
        args={[BOX_WORLD_SIZE, BOX_WORLD_SIZE]}
        rotation={[Math.PI / 2, 0, 0]}
        sectionSize={primary * scale}
        cellSize={secondary * scale}
        sectionThickness={1 * lineScale}
        sectionColor={palette.gridSection}
        cellThickness={0.8 * lineScale}
        cellColor={palette.gridCell}
        infiniteGrid={false}
        {...gridMaterialProps}
      />
    </group>
  );
}
