'use client';
import { GRAPH_COLORS } from '@/constants/Color';
import { createDefaultExpression } from '@/core/math/Expression';
import { Expression } from '@/interface/Expression';
import { cn } from '@/lib/utils';
import { useGeoStore } from '@/stores/geoStore';
import { Eye, EyeOff, GripVertical, Plus, Trash2 } from 'lucide-react';
import { useCallback } from 'react';
import { Button, Input, ScrollArea } from '../ui';

interface IExpressionPanel {
  expressions: Expression[];
  onChange: (expressions: Expression[]) => void;
  inputVal: string;
  handleInputOnChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const ExpressionBox = (props: IExpressionPanel) => {
  const { is3D } = useGeoStore();
  const { expressions, onChange, inputVal, handleInputOnChange } = props;

  const addExpression = useCallback(() => {
    const newExpression = createDefaultExpression(expressions.length);
    onChange([...expressions, newExpression]);
  }, [expressions, onChange]);
  const updateExpression = useCallback(
    (id: string, updates: Partial<Expression>) => {
      onChange(expressions.map((e) => (e.id === id ? { ...e, ...updates } : e)));
    },
    [expressions, onChange],
  );
  const removeExpression = useCallback(
    (id: string) => {
      onChange(expressions.filter((e) => e.id !== id));
    },
    [expressions, onChange],
  );

  const cycleColor = useCallback(
    (id: string, currentColor: string) => {
      const currentIndex = GRAPH_COLORS.indexOf(currentColor);
      const nextIndex = (currentIndex + 1) % GRAPH_COLORS.length;
      updateExpression(id, { color: GRAPH_COLORS[nextIndex] });
    },
    [updateExpression],
  );

  return (
    <div className='bg-background flex w-87 flex-col border-r border-zinc-800 p-4'>
      <div className='border-sidebar-border border-b px-4 py-3'>
        <h2 className='text-sidebar-foreground text-sm font-semibold'>Expressions</h2>
      </div>
      <ScrollArea className='flex-1'>
        <div className='flex flex-col gap-2 p-2'>
          <input
            type='text'
            value={inputVal}
            onChange={handleInputOnChange}
            placeholder='Equation Input...'
            className='border-1-gray-300 rounded-md p-2'
          />
          {expressions.map((expression, index) => (
            <div
              key={expression.id}
              className={cn(
                'group hover:border-sidebar-border hover:bg-sidebar-accent/50 flex w-full items-center justify-between rounded-lg border border-transparent p-2 transition-colors',
                !expression.visible && 'opacity-50',
              )}
            >
              <div>
                <GripVertical className='text-muted-foreground size-3 cursor-grab opacity-0 transition-all group-hover:opacity-100' />
              </div>
              <div className='flex shrink-0 items-center gap-2'>
                <Button
                  onClick={() => cycleColor(expression.id, expression.color)}
                  className='size-5 rounded-full transition'
                  style={{
                    backgroundColor: expression.color,
                  }}
                />
                <div className='flex min-w-0 items-center gap-1'>
                  <span className='text-muted-foreground font-mono text-xs'>
                    {is3D ? `z${index + 1}=` : `y${index + 1}=`}
                  </span>
                  <Input
                    type='text'
                    value={expression.text}
                    onChange={(e) => {
                      updateExpression(expression.id, { text: e.target.value });
                    }}
                    placeholder=''
                    className='rounded-md border-none bg-transparent p-2 px-1 font-mono text-sm shadow-none focus:border-2 focus:border-black'
                  />
                </div>
              </div>
              <div className='flex items-center gap-1 opacity-0 transition-all group-hover:opacity-100'>
                <Button>
                  {expression.visible ? (
                    <Eye className='size-3.5' />
                  ) : (
                    <EyeOff className='size-3.5' />
                  )}
                </Button>
                <Button>
                  <Trash2 className='size-3.5' />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
      <div className='border-sidebar-border border-t p-2'>
        <Button
          variant='ghost'
          size='sm'
          onClick={addExpression}
          className='text-muted-foreground w-full justify-start gap-2'
        >
          <Plus className='size-4' />
          Add Expression
        </Button>
      </div>
    </div>
  );
};
