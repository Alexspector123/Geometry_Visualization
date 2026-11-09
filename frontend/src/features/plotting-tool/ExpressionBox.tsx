'use client';
import { GRAPH_COLORS } from '@/constants/Color';

import { ExpressionInput } from '@/components/common/input/ExpressionInput';
import { createDefaultExpression } from '@/core/math/Expression';
import { IGeoElement } from '@/interface';
import { useCanvasStore } from '@/stores';
import { useGeoStore } from '@/stores/geoStore';
import { debounce } from 'lodash';
import { Plus } from 'lucide-react';
import { useCallback, useMemo } from 'react';
import { Button, ScrollArea } from '../../components/ui';

interface IExpressionPanel {
  expressions: IGeoElement[];
  onChange: (expressions: IGeoElement[]) => void;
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
          currentExpr: IGeoElement,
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
        500,
      ),
    [],
  );

  const updateExpression = useCallback(
    (id: string, updates: Partial<IGeoElement>) => {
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
            <ExpressionInput
              key={expression.id}
              expression={expression}
              index={index}
              updateExpression={updateExpression}
              removeExpression={removeExpression}
            />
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
