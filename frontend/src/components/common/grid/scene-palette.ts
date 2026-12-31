'use client';

import type { ColourMode } from '@/constants/Color';
import { useCanvasStore } from '@/stores';
import { useEffect, useState } from 'react';

export interface ScenePalette {
  background: string; // Canvas clear colour
  gridSection: string; // Major gridline, every `primaryStep`
  gridCell: string; // Minor gridline
  axis: string;
  axisOpacity: number; // Opacity of the 2D axis bars
  axisLabel: string; //  2D tick labels
  axis3D: string; // 3D axis cylinders
  axisLabel3D: string; // 3D tick labels
  boxEdge: string; // Bounding-box wireframe
  axisX: string;
  axisY: string;
  axisZ: string;
  // Lambert shading moves a surface by its normal, the same luminance channel a colourblind viewer leans on
  ambient: number;
  directional: number;
}

const DARK: ScenePalette = {
  background: '#09090b', // zinc-950
  gridSection: '#3f3f46', // zinc-700
  gridCell: '#27272a', // zinc-800
  axis: '#a1a1aa', // zinc-400
  axisOpacity: 0.65,
  axisLabel: '#a1a1aa', // zinc-400
  axis3D: '#52525b', // zinc-600
  axisLabel3D: '#71717a', // zinc-500
  boxEdge: '#3f3f46', // zinc-700
  axisX: '#f87171', // red-400
  axisY: '#34d399', // emerald-400
  axisZ: '#818cf8', // indigo-400
  ambient: 0.5,
  directional: 1.5,
};

const LIGHT: ScenePalette = {
  background: '#ffffff',
  gridSection: '#9ca3af', // gray-400
  gridCell: '#e5e7eb', // gray-200
  axis: '#18181b', // zinc-900
  axisOpacity: 0.5,
  axisLabel: '#27272a', // zinc-800
  axis3D: '#a1a1aa', // zinc-400
  axisLabel3D: '#71717a', // zinc-500
  boxEdge: '#475569', // slate-600
  axisX: '#dc2626', // red-600
  axisY: '#16a34a', // green-600
  axisZ: '#4f46e5', // indigo-600
  ambient: 0.5,
  directional: 1.5,
};

const HIGH_CONTRAST: ScenePalette = {
  background: '#ffffff',
  gridSection: '#767676', // 4.5:1 on white
  gridCell: '#c8c8c8',
  axis: '#000000',
  axisOpacity: 1,
  axisLabel: '#000000',
  axis3D: '#000000',
  axisLabel3D: '#000000',
  boxEdge: '#000000',
  axisX: '#cc0000',
  axisY: '#006600',
  axisZ: '#0000cc',
  ambient: 0.9,
  directional: 0.4,
};

const DEUTERANOPIA: ScenePalette = {
  background: '#ffffff',
  gridSection: '#8a8a8a',
  gridCell: '#d4d4d4',
  axis: '#000000',
  axisOpacity: 1,
  axisLabel: '#000000',
  axis3D: '#3f3f46',
  axisLabel3D: '#000000',
  boxEdge: '#52525b',
  axisX: '#d55e00', // vermillion
  axisY: '#0072b2', // blue
  axisZ: '#000000', // black — legible only because the background is light
  ambient: 0.9,
  directional: 0.4,
};

export function useIsDarkMode() {
  const [isDark, setIsDark] = useState(() =>
    typeof document === 'undefined' ? true : document.documentElement.classList.contains('dark'),
  );

  useEffect(() => {
    const root = document.documentElement;
    const read = () => setIsDark(root.classList.contains('dark'));
    read();

    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return isDark;
}

export function scenePaletteFor(mode: ColourMode, isDark: boolean): ScenePalette {
  if (mode === 'high-contrast') return HIGH_CONTRAST;
  if (mode === 'deuteranopia') return DEUTERANOPIA;
  return isDark ? DARK : LIGHT;
}

export function useScenePalette(): ScenePalette {
  const isDark = useIsDarkMode();
  const colourMode = useCanvasStore((state) => state.colourMode);
  return scenePaletteFor(colourMode, isDark);
}
