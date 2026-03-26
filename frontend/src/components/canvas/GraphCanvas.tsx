import { InteractiveGraph } from '@/components/common';
import { CustomGrid, IGridStatus, IViewportData } from '@/components/common/Grid';
import { createDefaultExpression } from '@/core/math/Expression';
import { GeometryRenderer } from '@/features/plotting/GeometryRenderer';
import { PreviewRenderer } from '@/features/plotting/PreviewRenderer';
import { GeoElement } from '@/interface';
import { Canvas } from '@react-three/fiber';
import { SceneController } from '../../features/plotting/ScreenController';

export const GraphCanvas = (props: {
  expressions: GeoElement[];
  viewport: React.RefObject<IViewportData>;
  gridStatus: IGridStatus;
}) => {
  const { expressions, viewport, gridStatus } = props;
  const exp: GeoElement = {
    ...createDefaultExpression(0),
    definition: 'sin(x)',
  };
  return (
    <Canvas gl={{ localClippingEnabled: true }}>
      <color attach='background' args={['white']} />
      <SceneController />
      <CustomGrid viewportRef={viewport} gridStatus={gridStatus} />
      <GeometryRenderer expressions={expressions} viewportRef={viewport} />
      {/*<ImplicitGraph expression={exp} viewportRef={viewport} />*/}
      <PreviewRenderer viewportRef={viewport} />
      <InteractiveGraph viewportRef={viewport} />
    </Canvas>
  );
};
