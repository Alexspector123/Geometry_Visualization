'use client';

import { cn } from '@/lib';
import { Keyboard } from 'lucide-react';
import type { MathfieldElement } from 'mathlive';
import React, { useEffect, useRef, useState } from 'react';
import { Button } from '../ui';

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

interface MathFieldProps {
  value: string;
  onChange: (value: string) => void;
  outputFormat?: 'latex' | 'ascii-math';
  readOnly?: boolean;
  className?: string;
}

export const MathField = (mathfieldProps: MathFieldProps) => {
  const { value, onChange, outputFormat = 'latex', readOnly, className } = mathfieldProps;

  const mathfieldRef = useRef<MathfieldElement | null>(null);
  const [isInput, setIsInput] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    loadMathlive().then(() => {
      setIsInput(true);
    });
  }, []);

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
      setIsKeyboardVisible(false);
      window.mathVirtualKeyboard?.hide();
    };

    mf.addEventListener('input', handleInput);
    mf.addEventListener('focus', handleFocus);
    mf.addEventListener('blur', handleBlur);
    return () => {
      mf.removeEventListener('input', handleInput);
      mf.removeEventListener('focus', handleFocus);
      mf.removeEventListener('blur', handleBlur);
    };
  }, [isInput, onChange, outputFormat, readOnly]);

  useEffect(() => {
    const mf = mathfieldRef.current;
    if (!isInput || !mf) return;

    const currentVal =
      outputFormat === 'ascii-math' ? mf.getValue('ascii-math') : mf.getValue('latex');

    if (currentVal !== value) {
      mf.setValue(value, { silenceNotifications: true, format: outputFormat });
    }
  }, [value, isInput, outputFormat]);

  const toggleKeyboard = () => {
    const mf = mathfieldRef.current;
    const keyboard = window.mathVirtualKeyboard;
    if (!mf || !keyboard) return;

    mf.focus();
    if (keyboard.visible) {
      keyboard.hide({ animate: true });
      setIsKeyboardVisible(false);
    } else {
      keyboard.show({ animate: true });
      setIsKeyboardVisible(true);
    }
  };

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
          onClick={toggleKeyboard}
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
