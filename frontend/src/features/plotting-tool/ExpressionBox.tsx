'use client';

import { ExpressionInput } from '@/components/common/input/ExpressionInput';
import type { MoveOutDirection } from '@/components/common/math-field';
import { ScrollArea } from '@/components/ui';
import { createDefaultExpression } from '@/core/math/Expression';
import { Dimension, IGeoElement } from '@/interface';
import { useCanvasStore } from '@/stores';
import { useGeoStore } from '@/stores/geoStore';
import { debounce } from 'lodash';
import { Plus } from 'lucide-react';
import type { MathfieldElement } from 'mathlive';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const SYNTAX_REFERENCE = [
  { token: '+ - * /', meaning: 'arithmetic' },
  { token: '^', meaning: 'power' },
  { token: 'sin cos', meaning: 'trigonometric' },
  { token: 'abs', meaning: 'absolute value' },
  { token: 'x y z', meaning: 'coordinates' },
];

interface IExpressionPanel {
  expressions: IGeoElement[];
  onChange: (expressions: IGeoElement[]) => void;
  readOnly?: boolean;
}

export const ExpressionBox = (props: IExpressionPanel) => {
  const { expressions, onChange, readOnly } = props;
  const { addElement, removeElement, elements, updateElement } = useGeoStore();
  const [showSyntax, setShowSyntax] = useState(false);
  const is3D = useCanvasStore((state) => state.is3D);
  const mode: Dimension = is3D ? '3D' : '2D';

  const visibleExpressions = useMemo(
    () => expressions.filter((e) => (e.dimension ?? mode) === mode),
    [expressions, mode],
  );
  const hiddenCount = expressions.length - visibleExpressions.length;

  // One live math field per row
  const fieldsRef = useRef(new Map<string, MathfieldElement>());
  const pendingFocusRef = useRef<string | null>(null);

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
    [expressions, elements, addElement, updateElement, onChange, debouncedSyncToStore],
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
      <ScrollArea className='min-h-0 flex-1'>
        <ul className='flex flex-col gap-1 p-2'>
          {visibleExpressions.map((expression, index) => (
            <li key={expression.id}>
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
            <button
              type='button'
              onClick={addExpression}
              className='border-border text-muted-foreground flex w-full cursor-pointer items-center justify-center gap-2 rounded border border-dashed py-2 font-mono text-xs transition-colors hover:border-indigo-500/50 hover:bg-indigo-500/10 hover:text-indigo-700 dark:hover:text-indigo-300'
            >
              <Plus className='size-3.5' />
              Add {mode} expression
            </button>
            {hiddenCount > 0 && (
              <p className='text-muted-foreground/70 mt-2 px-1 font-mono text-[10px]'>
                {hiddenCount} hidden in {is3D ? '2D' : '3D'}
              </p>
            )}
          </div>
        )}

        {/* Syntax reference */}
        <section>
          <h2>
            <button
              type='button'
              onClick={() => setShowSyntax((v) => !v)}
              aria-expanded={showSyntax}
              className='text-muted-foreground/70 hover:text-foreground flex w-full cursor-pointer items-center justify-between px-3 py-2 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors'
            >
              Syntax
              <span aria-hidden='true'>{showSyntax ? '−' : '+'}</span>
            </button>
          </h2>
          {showSyntax && (
            <dl className='grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 px-3 pb-3'>
              {SYNTAX_REFERENCE.map((entry) => (
                <div key={entry.token} className='col-span-2 grid grid-cols-subgrid'>
                  <dt className='text-foreground/90 font-mono text-[11px]'>{entry.token}</dt>
                  <dd className='text-muted-foreground font-mono text-[11px]'>{entry.meaning}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      </footer>
    </div>
  );
};
