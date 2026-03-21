import { InteractiveGraph } from '@/components/common';
import { CustomGrid, IViewportData } from '@/components/common/Grid';
import { GeometryRenderer } from '@/features/plotting/GeometryRenderer';
import { Expression } from '@/interface/Expression';
import { Canvas } from '@react-three/fiber';
import { useRef } from 'react';
import { SceneController } from '../../features/plotting/ScreenController';

export const GraphCanvas = (props: { expressions: Expression[] }) => {
  const { expressions } = props;
  const viewport = useRef<IViewportData>({
    minX: -10,
    maxX: 10,
    minY: -10,
    maxY: 10,
    width: 20,
    height: 20,
    zoom: 40,
    initialSize: 20,
  });
  return (
    <Canvas gl={{ localClippingEnabled: true }}>
      <color attach='background' args={['white']} />
      <SceneController />
      <CustomGrid viewportRef={viewport} />
      <GeometryRenderer expressions={expressions} viewportRef={viewport} />
      <InteractiveGraph viewportRef={viewport} />
    </Canvas>
  );
};
