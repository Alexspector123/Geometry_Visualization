'use client';

import type { Dimension } from '@/interface';
import { compile, type EvalFunction } from 'mathjs';
import type { CanvasPalette } from './canvas-palette';
import { GalleryDemo2D } from './galleryDemo2D';
import { GalleryDemo3D } from './galleryDemo3D';

const compiledCache = new Map<string, EvalFunction | null>();
export function compileExpression(expression: string): EvalFunction | null {
  const cached = compiledCache.get(expression);
  if (cached !== undefined) return cached;
  let node: EvalFunction | null = null;
  try {
    node = compile(expression);
  } catch {
    node = null;
  }
  compiledCache.set(expression, node);
  return node;
}

export const DEMO_CELLS_X = 40;
export const DEMO_WORLD_HALF = 3.2;

/** The technical gridlines + x/y axis cross, identical for every gallery demo. */
export function drawGridAndAxes(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  step: number,
  cols: number,
  rows: number,
  palette: CanvasPalette,
) {
  ctx.lineWidth = 1;
  for (let i = 0; i <= cols; i++) {
    const x = Math.round(i * step) + 0.5;
    ctx.strokeStyle = i % 4 === 0 ? palette.major : palette.minor;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let j = 0; j <= rows; j++) {
    const y = Math.round(j * step) + 0.5;
    ctx.strokeStyle = j % 4 === 0 ? palette.major : palette.minor;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const cx = w / 2;
  const cy = h / 2;
  ctx.strokeStyle = palette.axis;
  ctx.beginPath();
  ctx.moveTo(0, Math.round(cy) + 0.5);
  ctx.lineTo(w, Math.round(cy) + 0.5);
  ctx.moveTo(Math.round(cx) + 0.5, 0);
  ctx.lineTo(Math.round(cx) + 0.5, h);
  ctx.stroke();
}

export function strokeContour(
  ctx: CanvasRenderingContext2D,
  field: Float32Array,
  cols: number,
  rows: number,
  step: number,
  palette: CanvasPalette,
) {
  ctx.lineJoin = 'round';
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass === 0 ? palette.contourSoft : palette.contour;
    ctx.lineWidth = pass === 0 ? 5 : 1.5;
    ctx.beginPath();
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const i0 = j * (cols + 1) + i;
        const a = field[i0];
        const b = field[i0 + 1];
        const c = field[i0 + cols + 2];
        const d = field[i0 + cols + 1];
        if (
          !Number.isFinite(a) ||
          !Number.isFinite(b) ||
          !Number.isFinite(c) ||
          !Number.isFinite(d)
        ) {
          continue;
        }
        const x0 = i * step;
        const y0 = j * step;

        let n = 0;
        const px = [0, 0, 0, 0];
        const py = [0, 0, 0, 0];
        if (a * b < 0) {
          px[n] = x0 + (a / (a - b)) * step;
          py[n++] = y0;
        }
        if (b * c < 0) {
          px[n] = x0 + step;
          py[n++] = y0 + (b / (b - c)) * step;
        }
        if (d * c < 0) {
          px[n] = x0 + (d / (d - c)) * step;
          py[n++] = y0 + step;
        }
        if (a * d < 0) {
          px[n] = x0;
          py[n++] = y0 + (a / (a - d)) * step;
        }
        if (n >= 2) {
          ctx.moveTo(px[0], py[0]);
          ctx.lineTo(px[1], py[1]);
          if (n === 4) {
            ctx.moveTo(px[2], py[2]);
            ctx.lineTo(px[3], py[3]);
          }
        }
      }
    }
    ctx.stroke();
  }
}

export function GalleryDemo({
  expression,
  dimension,
}: {
  expression: string;
  dimension: Dimension;
}) {
  return dimension === '2D' ? (
    <GalleryDemo2D expression={expression} />
  ) : (
    <GalleryDemo3D expression={expression} />
  );
}
