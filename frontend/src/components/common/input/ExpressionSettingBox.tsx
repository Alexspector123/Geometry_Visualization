import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { GraphDisplayMode, IGeoElement } from '@/interface';
import { cn } from '@/lib';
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
      updateExpression(expression.id, { color: newColor });
    },
    [expression.id, updateExpression],
  );

  return (
    <div className='divide-border divide-y'>
      <header className='flex items-center justify-between px-3 py-2.5'>
        <span className='text-muted-foreground/70 font-mono text-[10px] tracking-[0.16em] uppercase'>
          Object
        </span>
        <span className='text-muted-foreground font-mono text-[11px]'>{expression.label}</span>
      </header>

      <section className='p-3'>
        <div className='flex items-center justify-between gap-3'>
          <Label htmlFor={toggleId} className='text-foreground font-mono text-xs'>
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
      </section>

      {showDisplayMode && (
        <section className='flex flex-col gap-2 p-3'>
          <span className='text-muted-foreground/70 font-mono text-[10px] tracking-[0.16em] uppercase'>
            Surface display
          </span>
          <div className='grid grid-cols-2 gap-1.5'>
            {DISPLAY_MODES.map((displayOption) => (
              <button
                key={displayOption.id}
                type='button'
                onClick={() => updateExpression(expression.id, { displayMode: displayOption.id })}
                aria-pressed={displayMode === displayOption.id}
                className={cn(
                  'cursor-pointer rounded border py-1.5 font-mono text-xs transition-colors',
                  displayMode === displayOption.id
                    ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                    : 'border-border text-muted-foreground hover:border-indigo-500/50 hover:bg-indigo-500/10 hover:text-indigo-700 dark:hover:text-indigo-300',
                )}
              >
                {displayOption.label}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
