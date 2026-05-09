import { InteractiveGraph } from '@/components/common';
import { CustomGrid, IGridStatus, IViewportData } from '@/components/common/grid/Grid';
import { GeometryRenderer } from '@/features/plotting/GeometryRenderer';
import { PreviewRenderer } from '@/features/plotting/PreviewRenderer';
import { IGeoElement } from '@/interface';
import { Canvas } from '@react-three/fiber';
import { SceneController } from '../../features/plotting/ScreenController';

export const GraphCanvas = (props: {
  expressions: IGeoElement[];
  viewport: React.RefObject<IViewportData>;
  gridStatus: IGridStatus;
}) => {
  const { expressions, viewport, gridStatus } = props;
  return (
    <Canvas gl={{ localClippingEnabled: true }}>
      <color attach='background' args={['white']} />
      <SceneController />
      <CustomGrid viewportRef={viewport} gridStatus={gridStatus} />
      <GeometryRenderer expressions={expressions} viewportRef={viewport} />
      <PreviewRenderer viewportRef={viewport} />
      <InteractiveGraph viewportRef={viewport} />
    </Canvas>
  );
};
