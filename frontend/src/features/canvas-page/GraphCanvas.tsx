import { InteractiveGraph } from '@/components/common';
import { CustomGrid, IGridStatus, IViewportData } from '@/components/common/grid/Grid';
import { useScenePalette } from '@/components/common/grid/scene-palette';
import { GeometryRenderer } from '@/features/plotting/GeometryRenderer';
import { IGeoElement } from '@/interface';
import { Canvas } from '@react-three/fiber';
import { SceneController } from '../../features/plotting/ScreenController';

export const GraphCanvas = (props: {
  expressions: IGeoElement[];
  viewport: React.RefObject<IViewportData>;
  gridStatus: IGridStatus;
}) => {
  const { expressions, viewport, gridStatus } = props;
  const palette = useScenePalette();

  return (
    <Canvas gl={{ localClippingEnabled: true }}>
      <color attach='background' args={[palette.background]} />
      <SceneController />
      <CustomGrid viewportRef={viewport} gridStatus={gridStatus} />
      <GeometryRenderer expressions={expressions} viewportRef={viewport} />
      <InteractiveGraph viewportRef={viewport} />
    </Canvas>
  );
};
