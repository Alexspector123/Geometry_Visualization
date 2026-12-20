import { ExpressionSettingBox } from '@/components/common/input/ExpressionSettingBox';
import { IGeoElement } from '@/interface';
import { useCanvasStore } from '@/stores/canvasStore';
import { useToolStore } from '@/stores/toolStore';
import { Html } from '@react-three/drei';
import { useEffect } from 'react';

export const ElementSettingsOverlay = (props: {
  expressions: IGeoElement[];
  updateExpression: (id: string, updates: Partial<IGeoElement>) => void;
}) => {
  const { expressions, updateExpression } = props;
  const panel = useToolStore((state) => state.settingsPanel);
  const closeSettingsPanel = useToolStore((state) => state.closeSettingsPanel);
  const is3D = useCanvasStore((state) => state.is3D);

  useEffect(() => {
    if (!panel) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSettingsPanel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [panel, closeSettingsPanel]);

  if (!panel) return null;

  const expression = expressions.find((e) => e.id === panel.id);
  if (!expression) return null;

  return (
    <Html
      position={[panel.anchor.x, panel.anchor.y, panel.anchor.z]}
      distanceFactor={is3D ? 10 : undefined}
      zIndexRange={[100, 0]}
      className='pointer-events-none'
    >
      <div
        className='border-border bg-popover text-popover-foreground pointer-events-auto w-56 -translate-x-1/2 translate-y-3 rounded border shadow-lg'
        onPointerDown={(e) => e.stopPropagation()}
      >
        <ExpressionSettingBox expression={expression} updateExpression={updateExpression} />
      </div>
    </Html>
  );
};
