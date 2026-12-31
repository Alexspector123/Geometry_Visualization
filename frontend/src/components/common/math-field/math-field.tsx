'use client';

import { cn } from '@/lib';
import { Keyboard } from 'lucide-react';
import type { MathfieldElement } from 'mathlive';
import React, { useEffect, useRef, useState } from 'react';
import { Button } from '../../ui';
import { useMathKeyboard } from '../math-keyboard';
import {
  configureMathfield,
  MATHFIELD_STYLE,
  readExpression,
  writeExpression,
} from './mathfield.config';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'math-field': React.DetailedHTMLProps<
        React.HTMLAttributes<MathfieldElement>,
        MathfieldElement
      >;
    }
  }
}

let mathlivePromise: Promise<typeof import('mathlive')> | null = null;
const loadMathlive = () => {
  if (!mathlivePromise) {
    mathlivePromise = import('mathlive');
  }
  return mathlivePromise;
};

export type MoveOutDirection = 'forward' | 'backward' | 'upward' | 'downward';

interface MathFieldProps {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  className?: string;
  onMount?: (mathfield: MathfieldElement | null) => void;
  onEnter?: () => void;
  onDeleteEmpty?: () => void;
  onMoveOut?: (direction: MoveOutDirection) => void;
}

export const MathField = (mathfieldProps: MathFieldProps) => {
  const { value, onChange, readOnly, className, onMount, onEnter, onDeleteEmpty, onMoveOut } =
    mathfieldProps;

  const mathfieldRef = useRef<MathfieldElement | null>(null);
  const [isInput, setIsInput] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const { isKeyboardVisible, toggleKeyboard, hideKeyboard } = useMathKeyboard();

  // Handlers are stored in a ref to avoid re-attaching event listeners on every render
  const handlersRef = useRef({ onChange, onEnter, onDeleteEmpty, onMoveOut, onMount });
  handlersRef.current = { onChange, onEnter, onDeleteEmpty, onMoveOut, onMount };

  // The last value emitted to the parent to avoid writing it back into the field
  const lastEmittedRef = useRef<string | null>(null);

  const pendingValueRef = useRef<string | null>(null);

  useEffect(() => {
    loadMathlive().then(() => {
      setIsInput(true);
    });
  }, []);

  useEffect(() => {
    const mf = mathfieldRef.current;
    if (!isInput || !mf) return;

    handlersRef.current.onMount?.(mf);
    return () => handlersRef.current.onMount?.(null);
  }, [isInput]);

  useEffect(() => {
    const mf = mathfieldRef.current;
    if (!isInput || !mf) return;

    configureMathfield(mf, !!readOnly);

    const handleInput = () => {
      const nextValue = readExpression(mf);
      // Never emit a value that was just written into the field
      pendingValueRef.current = null;
      lastEmittedRef.current = nextValue;
      handlersRef.current.onChange(nextValue);
    };
    const handleFocus = () => setIsFocused(true);
    const handleBlur = () => {
      setIsFocused(false);
      hideKeyboard();

      const pending = pendingValueRef.current;
      pendingValueRef.current = null;
      if (pending === null || pending === readExpression(mf)) return;

      writeExpression(mf, pending);
      lastEmittedRef.current = pending;
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const { onEnter: enter, onDeleteEmpty: deleteEmpty } = handlersRef.current;

      if (event.key === 'Enter' && enter) {
        event.preventDefault();
        event.stopPropagation();
        enter();
        return;
      }
      if (event.key === 'Backspace' && deleteEmpty && mf.getValue('ascii-math') === '') {
        event.preventDefault();
        event.stopPropagation();
        deleteEmpty();
      }
    };

    const handleMoveOut = (event: Event) => {
      const direction = (event as CustomEvent<{ direction: MoveOutDirection }>).detail?.direction;
      const { onMoveOut: moveOut } = handlersRef.current;
      if (!direction || !moveOut) return;
      if (direction !== 'upward' && direction !== 'downward') return;

      event.preventDefault();
      moveOut(direction);
    };

    mf.addEventListener('input', handleInput);
    mf.addEventListener('focus', handleFocus);
    mf.addEventListener('blur', handleBlur);
    mf.addEventListener('keydown', handleKeyDown);
    mf.addEventListener('move-out', handleMoveOut);
    return () => {
      mf.removeEventListener('input', handleInput);
      mf.removeEventListener('focus', handleFocus);
      mf.removeEventListener('blur', handleBlur);
      mf.removeEventListener('keydown', handleKeyDown);
      mf.removeEventListener('move-out', handleMoveOut);
    };
  }, [isInput, readOnly, hideKeyboard]);

  useEffect(() => {
    const mf = mathfieldRef.current;
    if (!isInput || !mf) return;

    if (value === lastEmittedRef.current) return;

    if (readExpression(mf) === value) {
      lastEmittedRef.current = value;
      return;
    }

    // hold until user leaves the field to avoid rewrite
    if (mf.hasFocus()) {
      pendingValueRef.current = value;
      return;
    }

    writeExpression(mf, value);
    lastEmittedRef.current = value;
  }, [value, isInput]);

  return (
    <div className='relative flex w-full min-w-0 items-center'>
      <math-field
        ref={mathfieldRef}
        className={cn(
          'text-foreground w-full min-w-0 overflow-x-auto rounded-md border border-transparent bg-transparent px-1 py-1 pr-6 text-sm transition-colors focus-within:border-black focus:outline-none',
          className,
        )}
        style={MATHFIELD_STYLE}
      />
      {!readOnly && (
        <Button
          tabIndex={-1}
          aria-label='Toggle math keyboard'
          aria-pressed={isKeyboardVisible}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => toggleKeyboard(mathfieldRef.current)}
          className={cn(
            'text-muted-foreground hover:text-foreground absolute right-1 flex size-4 shrink-0 cursor-pointer items-center justify-center rounded bg-transparent transition-opacity hover:bg-transparent',
            isFocused || isKeyboardVisible ? 'opacity-100' : 'pointer-events-none opacity-0',
          )}
        >
          <Keyboard className='size-3.5' />
        </Button>
      )}
    </div>
  );
};
