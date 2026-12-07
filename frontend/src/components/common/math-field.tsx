'use client';

import { cn } from '@/lib';
import { Keyboard } from 'lucide-react';
import type { MathfieldElement } from 'mathlive';
import React, { useEffect, useRef, useState } from 'react';
import { Button } from '../ui';
import { useMathKeyboard } from './math-keyboard';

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
  outputFormat?: 'latex' | 'ascii-math';
  readOnly?: boolean;
  className?: string;
  onMount?: (mathfield: MathfieldElement | null) => void;
  onEnter?: () => void;
  onDeleteEmpty?: () => void;
  onMoveOut?: (direction: MoveOutDirection) => void;
}

export const MathField = (mathfieldProps: MathFieldProps) => {
  const {
    value,
    onChange,
    outputFormat = 'latex',
    readOnly,
    className,
    onMount,
    onEnter,
    onDeleteEmpty,
    onMoveOut,
  } = mathfieldProps;

  const mathfieldRef = useRef<MathfieldElement | null>(null);
  const [isInput, setIsInput] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const { isKeyboardVisible, toggleKeyboard, hideKeyboard } = useMathKeyboard();

  const handlersRef = useRef({ onEnter, onDeleteEmpty, onMoveOut, onMount });
  handlersRef.current = { onEnter, onDeleteEmpty, onMoveOut, onMount };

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

    mf.mathVirtualKeyboardPolicy = 'manual';
    mf.readOnly = !!readOnly;

    mf.inlineShortcuts = {
      ...mf.inlineShortcuts,
      abs: '\\operatorname{abs}',
    };

    const handleInput = () => {
      const nextValue =
        outputFormat === 'ascii-math' ? mf.getValue('ascii-math') : mf.getValue('latex');
      onChange(nextValue);
    };
    const handleFocus = () => setIsFocused(true);
    const handleBlur = () => {
      setIsFocused(false);
      hideKeyboard();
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
  }, [isInput, onChange, outputFormat, readOnly, hideKeyboard]);

  useEffect(() => {
    const mf = mathfieldRef.current;
    if (!isInput || !mf) return;

    const currentVal =
      outputFormat === 'ascii-math' ? mf.getValue('ascii-math') : mf.getValue('latex');

    if (currentVal !== value) {
      mf.setValue(value, { silenceNotifications: true, format: outputFormat });
    }
  }, [value, isInput, outputFormat]);

  return (
    <div className='relative flex w-full items-center'>
      <math-field
        ref={mathfieldRef}
        className={cn(
          'w-full rounded-md border border-transparent bg-transparent px-1 py-1 pr-6 text-sm transition-colors focus-within:border-black focus:outline-none',
          className,
        )}
        style={
          {
            '--contains-highlight-background-color': 'transparent',
            '--selection-background-color': 'rgba(59, 130, 246, 0.2)',
            '--caret-color': 'currentColor',
          } as React.CSSProperties
        }
      />
      {!readOnly && (
        <Button
          tabIndex={-1}
          aria-label='Toggle math keyboard'
          aria-pressed={isKeyboardVisible}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => toggleKeyboard(mathfieldRef.current)}
          className={cn(
            'text-muted-foreground hover:text-foreground absolute right-1 flex size-4 shrink-0 cursor-pointer items-center justify-center rounded transition-opacity',
            isFocused || isKeyboardVisible ? 'opacity-100' : 'pointer-events-none opacity-0',
          )}
        >
          <Keyboard className='size-3.5' />
        </Button>
      )}
    </div>
  );
};
