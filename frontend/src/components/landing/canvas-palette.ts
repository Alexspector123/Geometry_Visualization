'use client';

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

function readToken(name: string, fallback: string) {
  if (typeof window === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function hexToRgbTriplet(hex: string, fallback: string) {
  const match = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return fallback;
  const n = parseInt(match[1], 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

// Re-reads `build` on mount and whenever the `.dark` class flips
function useTokenPalette(build: () => CanvasPalette) {
  const paletteRef = useRef<CanvasPalette>(build());
  paletteRef.current = build();

  useEffect(() => {
    const observer = new MutationObserver(() => {
      paletteRef.current = build();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return paletteRef;
}

function buildSystemPalette(): CanvasPalette {
  const plot1 = readToken('--plot-1', '#1f5fe0');
  const plot1Rgb = hexToRgbTriplet(plot1, '31, 95, 224');
  const mutedForeground = readToken('--muted-foreground', 'oklch(0.556 0 0)');
  return {
    minor: readToken('--border', 'oklch(0.922 0 0)'),
    major: readToken('--guide', '#9fb0c0'),
    axis: readToken('--foreground', 'oklch(0.145 0 0)'),
    contour: plot1,
    contourSoft: `rgba(${plot1Rgb}, 0.22)`,
    vertex: readToken('--plot-3', '#18925a'),
    cellFill: `rgba(${plot1Rgb}, 0.12)`,
    cellStroke: plot1,
    prunedStroke: readToken('--border', 'oklch(0.922 0 0)'),
    label: mutedForeground,
    accentRgb: plot1Rgb,
  };
}

export function useCanvasPalette() {
  return useTokenPalette(buildSystemPalette);
}

function buildInkPalette(): CanvasPalette {
  const curve = readToken('--curve', '#63a4ff');
  const curveSoft = readToken('--curve-soft', 'rgba(99, 164, 255, 0.16)');
  return {
    minor: readToken('--ink-grid', '#182434'),
    major: readToken('--ink-border', '#1d2835'),
    axis: readToken('--ink-axis', '#3a4d61'),
    contour: curve,
    contourSoft: curveSoft,
    vertex: readToken('--plot-3', '#18925a'),
    cellFill: curveSoft,
    cellStroke: curve,
    prunedStroke: readToken('--ink-border', '#1d2835'),
    label: readToken('--ink-muted', '#8296ab'),
    accentRgb: hexToRgbTriplet(readToken('--plot-1', '#1f5fe0'), '99, 164, 255'),
  };
}

export function useInkCanvasPalette() {
  return useTokenPalette(buildInkPalette);
}
