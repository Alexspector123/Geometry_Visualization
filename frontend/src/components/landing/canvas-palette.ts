'use client';

import { useTheme } from 'next-themes';
import { useEffect, useRef } from 'react';

export interface CanvasPalette {
  minor: string; // Minor lattice line
  major: string; // Every fourth lattice line
  axis: string;
  contour: string; // The f = 0 contour
  contourSoft: string; // Wide, low-alpha halo drawn under the contour
  vertex: string; // Dual vertex marker
  cellFill: string; // Fill of a cell that still contains a root
  cellStroke: string; // Border of a cell that still contains a root
  prunedStroke: string; // Border of a cell discarded by the interval bound
  label: string; // Mono stage caption
  accentRgb: string; // Base RGB triplet of the accent, for depth-faded strokes: `r, g, b`
}

const DARK: CanvasPalette = {
  minor: 'rgba(39, 39, 42, 0.9)', // zinc-800
  major: 'rgba(63, 63, 70, 0.75)', // zinc-700
  axis: 'rgba(82, 82, 91, 0.55)', // zinc-600
  contour: 'rgba(129, 140, 248, 1)', // indigo-400
  contourSoft: 'rgba(99, 102, 241, 0.35)', // indigo-500
  vertex: 'rgba(34, 211, 238, 0.9)', // cyan-400
  cellFill: 'rgba(99, 102, 241, 0.18)',
  cellStroke: 'rgba(129, 140, 248, 0.55)',
  prunedStroke: 'rgba(63, 63, 70, 0.6)',
  label: 'rgba(113, 113, 122, 1)', // zinc-500
  accentRgb: '129, 140, 248',
};

const LIGHT: CanvasPalette = {
  minor: 'rgba(228, 228, 231, 0.95)', // zinc-200
  major: 'rgba(212, 212, 216, 0.95)', // zinc-300
  axis: 'rgba(161, 161, 170, 0.8)', // zinc-400
  contour: 'rgba(79, 70, 229, 0.95)', // indigo-600
  contourSoft: 'rgba(99, 102, 241, 0.2)', // indigo-500
  vertex: 'rgba(8, 145, 178, 0.95)', // cyan-600
  cellFill: 'rgba(99, 102, 241, 0.1)',
  cellStroke: 'rgba(79, 70, 229, 0.45)',
  prunedStroke: 'rgba(212, 212, 216, 0.95)',
  label: 'rgba(113, 113, 122, 1)', // zinc-500
  accentRgb: '79, 70, 229',
};

export function useCanvasPalette() {
  const { resolvedTheme } = useTheme();
  const paletteRef = useRef<CanvasPalette>(DARK);

  paletteRef.current = resolvedTheme === 'light' ? LIGHT : DARK;

  useEffect(() => {
    paletteRef.current = resolvedTheme === 'light' ? LIGHT : DARK;
  }, [resolvedTheme]);

  return paletteRef;
}
