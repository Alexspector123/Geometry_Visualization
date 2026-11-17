'use client';

import { useEffect, useRef } from 'react';
import { useCanvasPalette } from './canvas-palette';
import {
  compileExpression,
  DEMO_CELLS_X,
  DEMO_WORLD_HALF,
  drawGridAndAxes,
  strokeContour,
} from './galleryDemo';

export function GalleryDemo2D({ expression }: { expression: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const exprRef = useRef(expression);
  exprRef.current = expression;
  const paletteRef = useCanvasPalette();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let stale = true;
    const resize = () => {
      canvas.width = Math.max(canvas.offsetWidth * dpr, 1);
      canvas.height = Math.max(canvas.offsetHeight * dpr, 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stale = true;
    };
    resize();
    window.addEventListener('resize', resize);

    let field = new Float32Array(0);
    let raf = 0;
    let currentExpr = '';
    let currentNode: ReturnType<typeof compileExpression> = null;
    const scope = { x: 0, y: 0 };

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      if (w === 0 || h === 0) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const palette = paletteRef.current;

      if (currentExpr !== exprRef.current) {
        currentExpr = exprRef.current;
        currentNode = compileExpression(currentExpr);
        stale = true;
      }

      const step = w / DEMO_CELLS_X;
      const rows = Math.ceil(h / step);
      const cols = DEMO_CELLS_X;
      const need = (cols + 1) * (rows + 1);
      if (field.length < need) {
        field = new Float32Array(need);
        stale = true;
      }

      if (stale && currentNode) {
        const scale = Math.min(w, h) / (2 * DEMO_WORLD_HALF);
        const cx = w / 2;
        const cy = h / 2;
        for (let j = 0; j <= rows; j++) {
          scope.y = (cy - j * step) / scale;
          for (let i = 0; i <= cols; i++) {
            scope.x = (i * step - cx) / scale;
            const v = currentNode.evaluate(scope);
            field[j * (cols + 1) + i] = typeof v === 'number' && Number.isFinite(v) ? v : NaN;
          }
        }
        stale = false;
      }

      ctx.clearRect(0, 0, w, h);
      drawGridAndAxes(ctx, w, h, step, cols, rows, palette);
      if (currentNode) strokeContour(ctx, field, cols, rows, step, palette);

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, [paletteRef]);

  return <canvas ref={canvasRef} aria-hidden='true' className='block h-full w-full' />;
}
