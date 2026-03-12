import { InteractiveGraph } from '@/components/common';
import { CustomGrid, IViewportData } from '@/components/common/Grid';
import { Expression } from '@/interface/Expression';
import { Canvas } from '@react-three/fiber';
import { useRef } from 'react';
import { SceneController } from '../../features/plotting/ScreenController';
import { ImplicitGraph } from './2DScene/ImplicitGraph';

export const GraphCanvas = (props: { expressions: Expression[]; inputExpression: string }) => {
  const { expressions, inputExpression } = props;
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
    <Canvas>
      <color attach='background' args={['white']} />
      <SceneController />
      <CustomGrid viewportRef={viewport} />
      {expressions
        .filter((expr) => expr.text && expr.text.trim() !== '')
        .map((expression) => (
          <ImplicitGraph key={expression.id} expression={expression.text} viewportRef={viewport} />
        ))}
      <ImplicitGraph expression={inputExpression} viewportRef={viewport} />
      <InteractiveGraph />
    </Canvas>
  );
};
