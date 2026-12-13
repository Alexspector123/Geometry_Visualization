import { customMath } from '@/core/math/customMath';
import type { MathfieldElement } from 'mathlive';
import type React from 'react';

const OPEN_BRACKETS = '([{';
const BEFORE_OPEN_BAR = '+-*/^,;:=<>';

export const EXPRESSION_SHORTCUTS: Record<string, string> = {
  abs: String.raw`\left|#0\right|`,
};

export const MATHFIELD_STYLE = {
  '--contains-highlight-background-color': 'transparent',
  '--selection-background-color': 'rgba(59, 130, 246, 0.2)',
  '--caret-color': 'currentColor',
} as React.CSSProperties;

const isOpeningBar = (text: string, index: number): boolean => {
  let i = index - 1;
  while (i >= 0 && /\s/.test(text[i])) i--;
  if (i < 0) return true;

  const prev = text[i];
  return OPEN_BRACKETS.includes(prev) || BEFORE_OPEN_BAR.includes(prev);
};

interface Scan {
  out: string;
  next: number;
  closed: boolean;
}

// Converts from `index`, stopping after the closing bar when `inBar`
const scanBars = (text: string, index: number, inBar: boolean): Scan => {
  let out = '';
  let i = index;

  while (i < text.length) {
    const ch = text[i];
    if (ch !== '|') {
      out += ch;
      i++;
      continue;
    }

    if (inBar && !isOpeningBar(text, i)) {
      return { out, next: i + 1, closed: true };
    }

    const inner = scanBars(text, i + 1, true);
    if (!inner.closed) {
      return { out: out + text.slice(i), next: text.length, closed: false };
    }
    out += `abs(${inner.out})`;
    i = inner.next;
  }

  return { out, next: i, closed: false };
};

// |x - 1| -> abs(x - 1)
export const barsToAbs = (text: string): string =>
  text.includes('|') ? scanBars(text, 0, false).out : text;

// Unicode math operators the field emits (U+2217 for a multiplication) or that arrive on a paste
const OPERATOR_ALIASES: Record<string, string> = {
  '∗': '*', // ∗ asterisk operator
  '×': '*', // × multiplication sign
  '⋅': '*', // ⋅ dot operator
  '·': '*', // · middle dot
  '−': '-', // − minus sign
  '–': '-', // – en dash
  '—': '-', // — em dash
  '÷': '/', // ÷ division sign
  '∕': '/', // ∕ division slash
  ' ': ' ', // non-breaking space
  ' ': ' ', // thin space
  '​': '', // zero-width space
};

const OPERATOR_PATTERN = new RegExp(`[${Object.keys(OPERATOR_ALIASES).join('')}]`, 'g');

export const normalizeOperators = (text: string): string =>
  text.replace(OPERATOR_PATTERN, (char) => OPERATOR_ALIASES[char]);

export const configureMathfield = (mf: MathfieldElement, readOnly: boolean) => {
  mf.mathVirtualKeyboardPolicy = 'manual';
  mf.readOnly = readOnly;

  mf.inlineShortcuts = { ...mf.inlineShortcuts, ...EXPRESSION_SHORTCUTS };
};

export const readExpression = (mf: MathfieldElement): string =>
  barsToAbs(normalizeOperators(mf.getValue('ascii-math')));

export const writeExpression = (mf: MathfieldElement, value: string) => {
  try {
    mf.setValue(customMath.parse(value).toTex(), {
      silenceNotifications: true,
      format: 'latex',
    });
    return;
  } catch {
    console.warn(`Could not parse expression: ${value}`);
  }

  if (mf.getValue('ascii-math').trim() === '') {
    mf.setValue(value, { silenceNotifications: true, format: 'ascii-math' });
  }
};
