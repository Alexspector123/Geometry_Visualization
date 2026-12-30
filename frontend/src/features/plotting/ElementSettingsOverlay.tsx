import { ExpressionSettingBox } from '@/components/common/input/ExpressionSettingBox';
import { IGeoElement } from '@/interface';
import { useCanvasStore } from '@/stores/canvasStore';
import { useToolStore } from '@/stores/toolStore';
import { Html } from '@react-three/drei';
import { useEffect, useRef, useState } from 'react';

export const ElementSettingsOverlay = (props: {
  expressions: IGeoElement[];
  updateExpression: (id: string, updates: Partial<IGeoElement>) => void;
}) => {
  const { expressions, updateExpression } = props;
  const panel = useToolStore((state) => state.settingsPanel);
  const closeSettingsPanel = useToolStore((state) => state.closeSettingsPanel);
  const is3D = useCanvasStore((state) => state.is3D);

  const panelRef = useRef<HTMLDivElement>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const dragOrigin = useRef<{ pointerX: number; pointerY: number; offsetX: number; offsetY: number } | null>(null);

  useEffect(() => {
    setDragOffset({ x: 0, y: 0 });
  }, [panel?.id]);

  useEffect(() => {
    if (!panel) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSettingsPanel();
    };
    const onPointerDownOutside = (e: PointerEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        closeSettingsPanel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDownOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDownOutside);
    };
  }, [panel, closeSettingsPanel]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!dragOrigin.current) return;
      const { pointerX, pointerY, offsetX, offsetY } = dragOrigin.current;
      setDragOffset({ x: offsetX + (e.clientX - pointerX), y: offsetY + (e.clientY - pointerY) });
    };
    const onPointerUp = () => {
      dragOrigin.current = null;
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  if (!panel) return null;

  const expression = expressions.find((e) => e.id === panel.id);
  if (!expression) return null;

  const startDrag = (e: React.PointerEvent) => {
    if (!(e.target as HTMLElement).closest('[data-drag-handle]')) return;
    dragOrigin.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      offsetX: dragOffset.x,
      offsetY: dragOffset.y,
    };
  };

  return (
    <Html
      position={[panel.anchor.x, panel.anchor.y, panel.anchor.z]}
      zIndexRange={[100, 0]}
      className='pointer-events-none'
    >
      <div
        ref={panelRef}
        className='border-border bg-popover text-popover-foreground pointer-events-auto w-56 rounded border shadow-lg'
        style={{ transform: `translate(calc(-50% + ${dragOffset.x}px), calc(12px + ${dragOffset.y}px))` }}
        onPointerDown={(e) => {
          e.stopPropagation();
          startDrag(e);
        }}
      >
        <ExpressionSettingBox expression={expression} updateExpression={updateExpression} />
      </div>
    </Html>
  );
};
