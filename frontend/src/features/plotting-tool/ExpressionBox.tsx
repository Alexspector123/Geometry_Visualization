'use client';

import { ExpressionInput } from '@/components/common/input/ExpressionInput';

import type { MoveOutDirection } from '@/components/common/math-field';
import { Button, ScrollArea } from '@/components/ui';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import { createDefaultExpression } from '@/core/math/Expression';
import { Dimension, IGeoElement } from '@/interface';
import { activeDimension, isInDimension, useCanvasStore } from '@/stores';
import { useGeoStore } from '@/stores/geoStore';
import { parseDefinition } from '@/util/labelHandler';
import { debounce } from 'lodash';
import { Plus } from 'lucide-react';
import type { MathfieldElement } from 'mathlive';
import { useCallback, useEffect, useMemo, useRef } from 'react';

interface IExpressionPanel {
  expressions: IGeoElement[];
  onChange: (expressions: IGeoElement[]) => void;
  onUpdateExpression: (id: string, updates: Partial<IGeoElement>) => void;
  readOnly?: boolean;
}

export const ExpressionBox = (props: IExpressionPanel) => {
  const { expressions, onChange, onUpdateExpression, readOnly } = props;
  const { addElement, removeElement, elements } = useGeoStore();
  const is3D = useCanvasStore((state) => state.is3D);
  const mode: Dimension = activeDimension(is3D);

  const visibleExpressions = useMemo(
    () => expressions.filter((e) => isInDimension(e, is3D)),
    [expressions, is3D],
  );
  const hiddenCount = expressions.length - visibleExpressions.length;

  // One live math field per row
  const fieldsRef = useRef(new Map<string, MathfieldElement>());
  const pendingFocusRef = useRef<string | null>(null);

  // The store sync is debounced, so its callback must read the latest rows
  // instead of the array captured when typing started.
  const expressionsRef = useRef(expressions);
  expressionsRef.current = expressions;

  const registerField = useCallback(
    (id: string) => (mathfield: MathfieldElement | null) => {
      if (mathfield) fieldsRef.current.set(id, mathfield);
      else fieldsRef.current.delete(id);
    },
    [],
  );

  const focusRow = useCallback((id: string | undefined) => {
    if (!id) return false;
    const mathfield = fieldsRef.current.get(id);
    if (!mathfield) return false;
    mathfield.focus();
    return true;
  }, []);

  const addExpression = useCallback(() => {
    const newExpression = createDefaultExpression(expressions.length, mode);
    onChange([...expressions, newExpression]);
    return newExpression.id;
  }, [expressions, mode, onChange]);

  useEffect(() => {
    const pendingId = pendingFocusRef.current;
    if (!pendingId) return;
    if (focusRow(pendingId)) pendingFocusRef.current = null;
  }, [visibleExpressions, focusRow]);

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
          const { label: userLabel } = parseDefinition(currentExpr.definition);
          if (userLabel && result.fullDisplay && result.fullDisplay !== currentExpr.definition) {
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

      if (updates.definition === undefined) {
        onUpdateExpression(id, updates);
        return;
      }

      const updatedExpr = { ...currentExpr, ...updates };
      onChange(expressions.map((e) => (e.id === id ? updatedExpr : e)));
      debouncedSyncToStore(id, updatedExpr, addElement, (id: string, normalizedText: string) => {
        onChange(
          expressionsRef.current.map((e) =>
            e.id === id ? { ...e, definition: normalizedText } : e,
          ),
        );
      });
    },
    [expressions, elements, addElement, onUpdateExpression, onChange, debouncedSyncToStore],
  );

  const removeExpression = useCallback(
    (id: string) => {
      onChange(expressions.filter((e) => e.id !== id));
      removeElement(id);
    },
    [expressions, onChange, removeElement],
  );

  const handleRowEnter = useCallback(() => {
    pendingFocusRef.current = addExpression();
  }, [addExpression]);

  const handleRowDeleteEmpty = useCallback(
    (index: number) => {
      if (visibleExpressions.length <= 1) return;

      const row = visibleExpressions[index];
      const neighbour = visibleExpressions[index - 1] ?? visibleExpressions[index + 1];
      removeExpression(row.id);
      if (!focusRow(neighbour?.id)) pendingFocusRef.current = neighbour?.id ?? null;
    },
    [visibleExpressions, removeExpression, focusRow],
  );

  const handleRowMoveOut = useCallback(
    (index: number, direction: MoveOutDirection) => {
      const target =
        direction === 'upward' ? visibleExpressions[index - 1] : visibleExpressions[index + 1];
      focusRow(target?.id);
    },
    [visibleExpressions, focusRow],
  );

  return (
    <div className='flex h-full flex-col'>
      <header className='border-border flex items-center justify-between gap-2 border-b px-2 py-2'>
        {readOnly ? (
          <span className='text-foreground px-1 text-sm font-semibold'>Equations</span>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={addExpression}
                aria-label={`Add a new ${mode} expression`}
                className='text-foreground hover:bg-surface hover:text-action cursor-pointer gap-1.5 rounded bg-transparent px-1.5 py-1 text-left text-sm font-semibold transition-colors'
              >
                <Plus className='size-4 shrink-0' />
              </Button>
            </TooltipTrigger>
            <TooltipContent side='bottom'>Add a new expression</TooltipContent>
          </Tooltip>
        )}
        {hiddenCount > 0 && (
          <span className='text-muted-foreground/70 shrink-0 font-mono text-[10px]'>
            {hiddenCount} hidden in {is3D ? '2D' : '3D'}
          </span>
        )}
      </header>

      <ScrollArea className='min-h-0 flex-1'>
        <ul className='flex min-w-0 flex-col gap-1 p-2'>
          {visibleExpressions.map((expression, index) => (
            <li key={expression.id} className='min-w-0'>
              <ExpressionInput
                expression={expression}
                index={index}
                updateExpression={updateExpression}
                removeExpression={removeExpression}
                readOnly={readOnly}
                onMount={registerField(expression.id)}
                onEnter={readOnly ? undefined : handleRowEnter}
                onDeleteEmpty={readOnly ? undefined : () => handleRowDeleteEmpty(index)}
                onMoveOut={(direction) => handleRowMoveOut(index, direction)}
              />
            </li>
          ))}
        </ul>
      </ScrollArea>

      <footer className='border-border divide-border shrink-0 divide-y border-t'>
        {!readOnly && (
          <div className='p-2'>
            <Button
              onClick={addExpression}
              className='border-border text-muted-foreground flex w-full cursor-pointer items-center justify-center gap-2 rounded border border-dashed py-2 font-mono text-xs transition-colors hover:border-indigo-500/50 hover:bg-indigo-500/10 hover:text-indigo-700 dark:hover:text-indigo-300'
            >
              <Plus className='size-3.5' />
              Add {mode} expression
            </Button>
            {hiddenCount > 0 && (
              <p className='text-muted-foreground/70 mt-2 px-1 font-mono text-[10px]'>
                {hiddenCount} hidden in {is3D ? '2D' : '3D'}
              </p>
            )}
          </div>
        )}
      </footer>
    </div>
  );
};
