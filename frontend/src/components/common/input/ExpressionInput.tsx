import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { IGeoElement } from '@/interface';
import { cn } from '@/lib';
import { activeDimension, useCanvasStore } from '@/stores';
import { Settings, Trash2, TriangleAlert } from 'lucide-react';
import type { MathfieldElement } from 'mathlive';
import { useCallback, useMemo, useState } from 'react';
import { MathField, type MoveOutDirection } from '../math-field';
import { errorExpressionHandler } from './errorExpressionHandler';
import { ExpressionSettingBox } from './ExpressionSettingBox';

export const ExpressionInput = (props: {
  expression: IGeoElement;
  index: number;
  updateExpression: (id: string, updates: Partial<IGeoElement>) => void;
  removeExpression: (id: string) => void;
  readOnly?: boolean;
  onMount?: (mathfield: MathfieldElement | null) => void;
  onEnter?: () => void;
  onDeleteEmpty?: () => void;
  onMoveOut?: (direction: MoveOutDirection) => void;
}) => {
  const {
    expression,
    index,
    updateExpression,
    removeExpression,
    readOnly,
    onMount,
    onEnter,
    onDeleteEmpty,
    onMoveOut,
  } = props;
  const [isSetting, setIsSetting] = useState(false);
  const is3D = useCanvasStore((state) => state.is3D);

  const errorMessage = useMemo(
    () =>
      errorExpressionHandler(expression.definition, expression.dimension ?? activeDimension(is3D)),
    [expression.definition, expression.dimension, is3D],
  );
  const isError = errorMessage !== null;

  const handleChange = useCallback(
    (val: string) => {
      updateExpression(expression.id, { definition: val });
    },
    [expression.id, updateExpression],
  );

  const statusButton = (
    <button
      type='button'
      onClick={() => updateExpression(expression.id, { isVisible: !expression.isVisible })}
      aria-label={expression.isVisible ? 'Hide this object' : 'Show this object'}
      aria-pressed={expression.isVisible}
      className={cn(
        'flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full transition',
        isError && 'border-destructive text-destructive border-2',
      )}
      style={
        isError
          ? undefined
          : {
              backgroundColor: expression.isVisible ? expression.color : 'transparent',
              border: `2px solid ${expression.color}`,
            }
      }
    >
      {isError && <TriangleAlert className='size-3' aria-hidden='true' />}
    </button>
  );

  return (
    <div
      className={cn(
        'group hover:border-border hover:bg-muted/40 flex w-full min-w-0 items-center gap-2 rounded border border-transparent py-1.5 pr-1.5 transition-colors',
        !expression.isVisible && 'opacity-50',
        isError && 'border-destructive/40',
      )}
    >
      <div className='flex min-w-0 flex-1 items-center gap-2'>
        {errorMessage ? (
          <Tooltip>
            <TooltipTrigger asChild>{statusButton}</TooltipTrigger>
            <TooltipContent side='right' className='flex max-w-xs flex-col items-start gap-1'>
              <span className='font-mono text-[10px] tracking-[0.16em] uppercase'>
                {errorMessage.message}
              </span>
            </TooltipContent>
          </Tooltip>
        ) : (
          statusButton
        )}
        <div className='flex min-w-0 flex-1 items-center gap-1'>
          <span className='text-muted-foreground font-mono text-xs'>{`${index + 1}.`}</span>
          <MathField
            value={expression.definition}
            onChange={handleChange}
            readOnly={readOnly}
            onMount={onMount}
            onEnter={onEnter}
            onDeleteEmpty={onDeleteEmpty}
            onMoveOut={onMoveOut}
          />
        </div>
      </div>
      {!readOnly && (
        <div
          className={cn(
            'flex shrink-0 items-center gap-1 transition-opacity group-hover:opacity-100 focus-within:opacity-100',
            isSetting ? 'opacity-100' : 'opacity-0',
          )}
        >
          <Popover open={isSetting} onOpenChange={setIsSetting}>
            <PopoverTrigger asChild>
              <button
                type='button'
                aria-label={`Settings for definition ${index + 1}`}
                className='text-muted-foreground hover:text-foreground hover:bg-muted flex size-6 cursor-pointer items-center justify-center rounded transition-colors'
              >
                <Settings className='size-3.5' />
              </button>
            </PopoverTrigger>
            <PopoverContent
              side='right'
              align='start'
              className='border-border bg-background w-56 overflow-hidden p-0'
            >
              <ExpressionSettingBox expression={expression} updateExpression={updateExpression} />
            </PopoverContent>
          </Popover>

          <button
            type='button'
            onClick={() => removeExpression(expression.id)}
            aria-label={`Delete definition ${index + 1}`}
            className='text-muted-foreground hover:text-destructive hover:bg-muted flex size-6 cursor-pointer items-center justify-center rounded transition-colors'
          >
            <Trash2 className='size-3.5' />
          </button>
        </div>
      )}
    </div>
  );
};
