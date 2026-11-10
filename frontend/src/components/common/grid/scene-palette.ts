'use client';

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

export function useScenePalette(): ScenePalette {
  return useIsDarkMode() ? DARK : LIGHT;
}
