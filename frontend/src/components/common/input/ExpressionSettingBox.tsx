import { Button } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { GraphDisplayMode, IGeoElement } from '@/interface';
import { cn } from '@/lib';
import { useGeoStore } from '@/stores';
import { useCallback } from 'react';
import { ColorPicker } from './ColorPicker';

interface IExpressionSettingBoxProps {
  expression: IGeoElement;
  updateExpression: (id: string, updates: Partial<IGeoElement>) => void;
}

const DISPLAY_MODES: { id: GraphDisplayMode; label: string }[] = [
  { id: 'solid', label: 'Solid' },
  { id: 'wireframe', label: 'Wireframe' },
];

export const ExpressionSettingBox = (props: IExpressionSettingBoxProps) => {
  const { expression, updateExpression } = props;
  const toggleId = `visibility-${expression.id}`;
  const showDisplayMode = expression.type === 'GRAPH' && expression.dimension === '3D';
  const displayMode: GraphDisplayMode = expression.displayMode ?? 'solid';

  const changeColor = useCallback(
    (newColor: string) => {
      updateExpression(expression.id, { color: newColor, colorPinned: true });
    },
    [expression.id, updateExpression],
  );

  const resetColor = useGeoStore((state) => state.resetColor);
  const enableReset =
    expression.colorPinned && (expression.colorIndex !== undefined || !!expression.colorRole);

  return (
    <div className='divide-border divide-y'>
      <header
        data-drag-handle
        className='flex cursor-grab items-center justify-between px-3 py-2.5 touch-none active:cursor-grabbing'
      >
        <span className='text-muted-foreground/70 text-[10px] tracking-[0.16em] uppercase'>
          Object
        </span>
        <span className='text-muted-foreground text-[11px]'>{expression.label}</span>
      </header>

      <section className='p-3'>
        <div className='flex items-center justify-between gap-3'>
          <Label htmlFor={toggleId} className='text-foreground text-xs'>
            Show graph
          </Label>
          <Switch
            id={toggleId}
            checked={expression.isVisible}
            onCheckedChange={(isVisible) => updateExpression(expression.id, { isVisible })}
          />
        </div>
      </section>

      <section>
        <ColorPicker color={expression.color} onChange={changeColor} />
        {enableReset && (
          <div className='px-3 pb-3'>
            <Button
              variant='outline'
              size='sm'
              onClick={() => resetColor(expression.id)}
              className='border-border hover:border-action rounded-lg border hover:border-2
              text-muted-foreground text-xs hover:text-action
              w-full 
              cursor-pointer  
               py-1.5  transition-colors'
            >
              Reset to palette
            </Button>
            <p className='text-muted-foreground/70 mt-1.5 text-[10px]'>
              A hand-picked colour stays put when the colour mode changes.
            </p>
          </div>
        )}
      </section>

      {showDisplayMode && (
        <section className='flex flex-col gap-2 p-3'>
          <span className='text-muted-foreground/70 text-[10px] tracking-[0.16em] uppercase'>
            Surface display
          </span>
          <div className='grid grid-cols-2 gap-1.5'>
            {DISPLAY_MODES.map((displayOption) => (
              <Button
              variant='outline'
                key={displayOption.id}
                onClick={() => updateExpression(expression.id, { displayMode: displayOption.id })}
                aria-pressed={displayMode === displayOption.id}
                className={cn(
                  'cursor-pointer rounded-lg py-1.5 text-xs transition-colors border-border',
                  displayMode === displayOption.id
                    ? 'border-action bg-slate-100 text-action dark:border-action border-2'
                    : 'text-muted-foreground hover:border-action hover:bg-slate-100 hover:border-2 hover:text-action',
                )}
              >
                {displayOption.label}
              </Button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
