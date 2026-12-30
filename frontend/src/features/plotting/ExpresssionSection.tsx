'use client';

import { Button } from '@/components/ui';
import { IGeoElement } from '@/interface';
import { cn } from '@/lib';
import { useToolStore } from '@/stores/toolStore';
import { ChevronLeft } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { ExpressionBox } from '../plotting-tool/ExpressionBox';

interface ISidebarProps {
  expressions: IGeoElement[];
  onExpressionsChange: (expressions: IGeoElement[]) => void;
  updateExpression: (id: string, updates: Partial<IGeoElement>) => void;
  readOnly?: boolean;
}

const DEFAULT_WIDTH = 320;
const MIN_WIDTH = 220;
const MAX_WIDTH = 480;
const RAIL_WIDTH = 32;

export const ExpressionSection = (props: ISidebarProps) => {
  const { expressions, onExpressionsChange, updateExpression, readOnly } = props;
  const toolHint = useToolStore((state) => state.toolHint);

  const [collapsed, setCollapsed] = useState(false);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [isResizing, setIsResizing] = useState(false);
  const resizeOrigin = useRef<{ pointerX: number; width: number } | null>(null);

  const startResize = useCallback(
    (e: React.PointerEvent) => {
      if (collapsed) return;
      resizeOrigin.current = { pointerX: e.clientX, width };
      setIsResizing(true);

      const onPointerMove = (moveEvent: PointerEvent) => {
        if (!resizeOrigin.current) return;
        const nextWidth =
          resizeOrigin.current.width + (moveEvent.clientX - resizeOrigin.current.pointerX);
        setWidth(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, nextWidth)));
      };
      const onPointerUp = () => {
        resizeOrigin.current = null;
        setIsResizing(false);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
      };
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
    },
    [collapsed, width],
  );

  return (
    <aside
      aria-label='Equations'
      style={{ width: collapsed ? RAIL_WIDTH : width }}
      className={cn(
        'border-border bg-background relative flex h-full shrink-0 flex-col overflow-hidden border-r max-[820px]:hidden',
        !isResizing && 'transition-[width] duration-300 ease-in-out',
      )}
    >
      <Button
        aria-label={collapsed ? 'Expand equations panel' : 'Collapse equations panel'}
        onClick={() => setCollapsed((value) => !value)}
        variant='ghost'
        size='icon-sm'
        className='text-muted-foreground hover:text-foreground absolute top-2 right-1 z-10 cursor-pointer'
      >
        <ChevronLeft
          size={16}
          className={cn('transition-transform duration-300 ease-in-out', collapsed && 'rotate-180')}
        />
      </Button>

      <div
        className={cn(
          'flex h-full min-w-0 flex-col transition-opacity duration-200 ease-in-out',
          collapsed ? 'pointer-events-none opacity-0' : 'opacity-100 delay-100',
        )}
        style={{ width }}
      >
        <ExpressionBox
          expressions={expressions}
          onChange={onExpressionsChange}
          onUpdateExpression={updateExpression}
          readOnly={readOnly}
        />

        {toolHint && (
          <p
            role='status'
            className='bg-surface text-foreground border-t-border border-l-action flex items-start gap-2 border-t border-l-2 px-3 py-2.5 text-sm'
          >
            <span className='min-w-0 flex-1'>{toolHint}</span>
          </p>
        )}
      </div>

      {!collapsed && (
        <div
          role='separator'
          aria-orientation='vertical'
          aria-label='Resize equations panel'
          onPointerDown={startResize}
          className='bg-border-on-surface/60 hover:bg-action/50 active:bg-action absolute top-0 right-0 h-full w-1 cursor-col-resize touch-none'
        />
      )}
    </aside>
  );
};
