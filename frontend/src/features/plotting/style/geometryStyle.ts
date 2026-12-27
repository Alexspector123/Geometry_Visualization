'use client';

import { useIsDarkMode } from '@/components/common';
import { ColourMode } from '@/constants';
import { IGeometryPalette } from '@/interface';
import { useCanvasStore } from '@/stores';

export const GEOMETRY_STYLE = {
  lineWidth: 3,
  thickLineWidth: 6,
  pointRadius: 0.15,
} as const;

export const PREVIEW_STYLE = {
  opacity: 0.4,
  pointOpacity: 0.55,
  pointRadiusScale: 1.15,
} as const;

export type ColorRole = 'construction' | 'point' | 'derivedPoint' | 'intersection';

const DEFAULT_DARK: IGeometryPalette = {
  construction: '#60a5fa', // blue-400
  point: '#a1a1aa', // zinc-400
  derivedPoint: '#4ade80', // green-400
  intersection: '#c084fc', // purple-400
  selected: '#facc15', // amber-400
};

const DEFAULT_LIGHT: IGeometryPalette = {
  construction: '#1d4ed8', // blue-700
  point: '#52525b', // zinc-600
  derivedPoint: '#15803d', // green-700
  intersection: '#7c3aed', // violet-600
  selected: '#b45309', // amber-700 — #facc15 is ~1.7:1 on white
};

const HIGH_CONTRAST: IGeometryPalette = {
  construction: '#0000cc',
  point: '#000000',
  derivedPoint: '#006600',
  intersection: '#8b008b',
  selected: '#b00000',
};

// Okabe–Ito
const DEUTERANOPIA: IGeometryPalette = {
  construction: '#0072b2', // blue
  point: '#000000',
  derivedPoint: '#009e73', // bluish green
  intersection: '#a1527f', // darkened reddish purple
  selected: '#d55e00', // vermillion
};

export function geometryPaletteFor(mode: ColourMode, isDarkMode: boolean): IGeometryPalette {
  if (mode == 'high-contrast') return HIGH_CONTRAST;
  if (mode == 'deuteranopia') return DEUTERANOPIA;
  return isDarkMode ? DEFAULT_DARK : DEFAULT_LIGHT;
}

export function useGeometryPalette(): IGeometryPalette {
  const isDarkMode = useIsDarkMode();
  const colourMode = useCanvasStore((state) => state.colourMode);
  return geometryPaletteFor(colourMode, isDarkMode);
}

export function useGeometryLineWidth(): number {
  const thick = useCanvasStore((state) => state.thickLines);
  return thick ? GEOMETRY_STYLE.thickLineWidth : GEOMETRY_STYLE.lineWidth;
}
