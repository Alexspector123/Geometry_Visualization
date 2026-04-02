'use client';
import { GRAPH_COLORS } from '@/constants/Color';

import { createDefaultExpression } from '@/core/math/Expression';
import { GeoElement } from '@/interface';
import { cn } from '@/lib/utils';
import { useCanvasStore } from '@/stores';
import { useGeoStore } from '@/stores/geoStore';
import { debounce } from 'lodash';
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { useCallback, useMemo } from 'react';
import { Button, Input, ScrollArea } from '../../components/ui';

interface IExpressionPanel {
  expressions: GeoElement[];
  onChange: (expressions: GeoElement[]) => void;
}

export const ExpressionBox = (props: IExpressionPanel) => {
  const { is3D } = useCanvasStore();
  const { expressions, onChange } = props;
  const { addElement, removeElement, elements, updateElement } = useGeoStore();

  const addExpression = useCallback(() => {
    const newExpression = createDefaultExpression(expressions.length);
    onChange([...expressions, newExpression]);
  }, [expressions, onChange]);
  const debouncedSyncToStore = useMemo(
    () =>
      debounce(
        (
          id: string,
          currentExpr: GeoElement,
          addElementFn: any,
          onSynced: (id: string, text: string) => void,
        ) => {
          const result = addElementFn({
            ...currentExpr,
          });
          if (result && result.fullDisplay && result.fullDisplay !== currentExpr.definition) {
            onSynced(id, result.fullDisplay);
          }
        },
        700,
      ),
    [],
  );

  const updateExpression = useCallback(
    (id: string, updates: Partial<GeoElement>) => {
      const currentExpr = expressions.find((e) => e.id === id);
      if (!currentExpr) return;

      const updatedExpr = { ...currentExpr, ...updates };
      const newExpressions = expressions.map((e) => (e.id === id ? updatedExpr : e));
      onChange(newExpressions);

      if (!currentExpr) return;
      if (updates.definition !== undefined) {
        debouncedSyncToStore(id, updatedExpr, addElement, (id: string, normalizedText: string) => {
          onChange(
            expressions.map((e) => (e.id === id ? { ...e, definition: normalizedText } : e)),
          );
        });
      } else {
        updateElement(id, {
          color: updatedExpr.color,
          isVisible: updatedExpr.isVisible,
        });
      }
    },
    [expressions, elements, addElement, updateElement],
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
      <ScrollArea className='flex-1'>
        <div className='flex flex-col gap-2'>
          {expressions.map((expression, index) => (
            <div
              key={expression.id}
              className={cn(
                'group hover:border-sidebar-border hover:bg-sidebar-accent/50 flex w-full items-center justify-between rounded-lg border border-transparent py-2 transition-colors',
                !expression.isVisible && 'opacity-50',
              )}
            >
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
                    value={expression.definition}
                    onChange={(e) => {
                      updateExpression(expression.id, { definition: e.target.value });
                    }}
                    placeholder=''
                    className='rounded-md border-none bg-transparent p-2 px-1 font-mono text-sm shadow-none focus:border-2 focus:border-black'
                  />
                </div>
              </div>
              <div className='flex items-center gap-1 opacity-0 transition-all group-hover:opacity-100'>
                <Button
                  onClick={() =>
                    updateExpression(expression.id, { isVisible: !expression.isVisible })
                  }
                >
                  {expression.isVisible ? (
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
