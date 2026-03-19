'use client';
import { GRAPH_COLORS } from '@/constants/Color';
import { createDefaultExpression } from '@/core/math/Expression';
import { Expression } from '@/interface/Expression';
import { cn } from '@/lib/utils';
import { useGeoStore } from '@/stores/geoStore';
import { identifyElementType } from '@/util/classifier';
import { debounce } from 'lodash';
import { Eye, EyeOff, GripVertical, Plus, Trash2 } from 'lucide-react';
import { useCallback, useMemo } from 'react';
import { Button, Input, ScrollArea } from '../../components/ui';

interface IExpressionPanel {
  expressions: Expression[];
  onChange: (expressions: Expression[]) => void;
}

export const ExpressionBox = (props: IExpressionPanel) => {
  const { is3D } = useGeoStore();
  const { expressions, onChange } = props;
  const { addElement, removeElement } = useGeoStore();

  const addExpression = useCallback(() => {
    const newExpression = createDefaultExpression(expressions.length);
    onChange([...expressions, newExpression]);
  }, [expressions, onChange]);
  const debouncedSyncToStore = useMemo(
    () =>
      debounce((id: string, currentExpr: Expression, detectedType: any, addElementFn: any) => {
        addElementFn({
          id: id,
          label: currentExpr.name || '',
          definition: currentExpr.text,
          type: detectedType,
          color: currentExpr.color,
          isVisible: currentExpr.visible,
          parents: currentExpr.parents || [],
          children: currentExpr.children || [],
          params: undefined,
        });
      }, 1000),
    [],
  );
  const updateExpression = useCallback(
    (id: string, updates: Partial<Expression>) => {
      const newExpressions = expressions.map((e) => (e.id === id ? { ...e, ...updates } : e));
      onChange(newExpressions);

      const currentExpr = newExpressions.find((e) => e.id === id);
      if (!currentExpr) return;

      if (updates.text !== undefined) {
        const detectedType = identifyElementType(currentExpr.text);
        debouncedSyncToStore(id, currentExpr, detectedType, addElement);
      } else if (updates.visible !== undefined || updates.color !== undefined) {
        const detectedType = identifyElementType(currentExpr.text);
        addElement({
          id: id,
          label: currentExpr.name || '',
          definition: currentExpr.text,
          type: detectedType,
          color: currentExpr.color,
          isVisible: currentExpr.visible,
          parents: currentExpr.parents || [],
          children: currentExpr.children || [],
          params: undefined,
        });
      }
    },
    [expressions, onChange, addElement, debouncedSyncToStore],
  );
  const removeExpression = useCallback(
    (id: string) => {
      onChange(expressions.filter((e) => e.id !== id));
      removeElement(id);
    },
    [expressions, onChange, removeElement],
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
    <div>
      <div className='border-sidebar-border border-b px-4 py-3'>
        <h2 className='text-sidebar-foreground text-sm font-semibold'>Expressions</h2>
      </div>
      <ScrollArea className='flex-1'>
        <div className='flex flex-col gap-2 p-2'>
          {expressions.map((expression, index) => (
            <div
              key={expression.id}
              className={cn(
                'group hover:border-sidebar-border hover:bg-sidebar-accent/50 flex w-full items-center justify-between rounded-lg border border-transparent p-2 transition-colors',
                !expression.visible && 'opacity-50',
              )}
            >
              <div className='flex shrink-0 items-center'>
                <GripVertical className='text-muted-foreground size-3 cursor-grab opacity-0 transition-all group-hover:opacity-100' />
              </div>
              <div className='flex min-w-0 flex-1 items-center gap-2'>
                <Button
                  onClick={() => cycleColor(expression.id, expression.color)}
                  className='size-5 rounded-full transition'
                  style={{
                    backgroundColor: expression.color,
                  }}
                />
                <div className='flex min-w-0 items-center gap-1'>
                  <span className='text-muted-foreground font-mono text-xs'>
                    {is3D ? `${index + 1}.` : `${index + 1}.`}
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
                <Button onClick={() => removeExpression(expression.id)}>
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
