import { InteractiveGraph } from '@/components/common';
import { CustomGrid, IGridStatus, IViewportData } from '@/components/common/grid/Grid';

import { useScenePalette } from '@/components/common/grid/scene-palette';
import { ToolPreview } from '@/features/plotting-tool/preview/ToolPreview';
import { ElementSettingsOverlay } from '@/features/plotting/ElementSettingsOverlay';
import { GeometryRenderer } from '@/features/plotting/GeometryRenderer';
import { SceneController } from '@/features/plotting/ScreenController';
import { IGeoElement } from '@/interface';
import { useCanvasStore } from '@/stores';
import { Bounds, useBounds } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';

const FitOnCommand = (props: { viewportRef: React.RefObject<IViewportData> }) => {
  const { viewportRef } = props;
  const bounds = useBounds();
  useFrame(() => {
    if (viewportRef.current.command?.type === 'HOME') {
      bounds.refresh().fit().clip();
      delete viewportRef.current.command;
    }
  });
  return null;
};

export const GraphCanvas = (props: {
  expressions: IGeoElement[];
  viewport: React.RefObject<IViewportData>;
  gridStatus: IGridStatus;
  updateExpression: (id: string, updates: Partial<IGeoElement>) => void;
}) => {
  const { expressions, viewport, gridStatus, updateExpression } = props;
  const palette = useScenePalette();
  const is3D = useCanvasStore((state) => state.is3D);

  return (
    <Canvas gl={{ localClippingEnabled: true }}>
      <ambientLight intensity={palette.ambient} />
      <directionalLight position={[10, 10, 10]} intensity={palette.directional} />
      <color attach='background' args={[palette.background]} />
      <SceneController />
      <CustomGrid viewportRef={viewport} gridStatus={gridStatus} />

      {is3D ? (
        <GeometryRenderer expressions={expressions} viewportRef={viewport} />
      ) : (
        <Bounds margin={1.2}>
          <FitOnCommand viewportRef={viewport} />
          <GeometryRenderer expressions={expressions} viewportRef={viewport} />
        </Bounds>
      )}
      <ToolPreview viewportRef={viewport} />

      <InteractiveGraph viewportRef={viewport} />
      <ElementSettingsOverlay expressions={expressions} updateExpression={updateExpression} />
    </Canvas>
  );
};
