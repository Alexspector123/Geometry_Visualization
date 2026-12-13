'use client';

import type { MathfieldElement } from 'mathlive';
import { useCallback, useState } from 'react';
//import './math-keyboard.css';

export const useMathKeyboard = () => {
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  const toggleKeyboard = useCallback((mathfield: MathfieldElement | null) => {
    const keyboard = window.mathVirtualKeyboard;
    if (!mathfield || !keyboard) return;

    mathfield.focus();
    if (keyboard.visible) {
      keyboard.hide({ animate: true });
      setIsKeyboardVisible(false);
    } else {
      keyboard.show({ animate: true });
      setIsKeyboardVisible(true);
    }
  }, []);

  const hideKeyboard = useCallback(() => {
    window.mathVirtualKeyboard?.hide();
    setIsKeyboardVisible(false);
  }, []);

  return { isKeyboardVisible, toggleKeyboard, hideKeyboard };
};
