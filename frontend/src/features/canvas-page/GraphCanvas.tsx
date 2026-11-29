import { InteractiveGraph } from '@/components/common';
import { CustomGrid, IGridStatus, IViewportData } from '@/components/common/grid/Grid';
import { ToolPreview } from '@/features/plotting-tool/preview/ToolPreview';
import { GeometryRenderer } from '@/features/plotting/GeometryRenderer';
import { SceneController } from '@/features/plotting/ScreenController';
import { IGeoElement } from '@/interface';
import { Canvas } from '@react-three/fiber';

export const GraphCanvas = (props: {
  expressions: IGeoElement[];
  viewport: React.RefObject<IViewportData>;
  gridStatus: IGridStatus;
}) => {
  const { expressions, viewport, gridStatus } = props;
  return (
    <Canvas gl={{ localClippingEnabled: true }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 10]} intensity={1.5} />
      <SceneController />
      <CustomGrid viewportRef={viewport} gridStatus={gridStatus} />
      <GeometryRenderer expressions={expressions} viewportRef={viewport} />
      <ToolPreview />
      <InteractiveGraph viewportRef={viewport} />
    </Canvas>
  );
};
