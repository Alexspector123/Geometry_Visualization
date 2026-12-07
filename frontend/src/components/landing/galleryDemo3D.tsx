'use client';

import { useEffect, useRef } from 'react';
import { useCanvasPalette } from './canvas-palette';
import {
  DEMO_CELLS_X,
  DEMO_WORLD_HALF,
  compileExpression,
  drawGridAndAxes,
  strokeContour,
} from './galleryDemo';

const SWEEP_PERIOD_MS = 9000;

export function GalleryDemo3D({ expression }: { expression: string }) {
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
    const resize = () => {
      canvas.width = Math.max(canvas.offsetWidth * dpr, 1);
      canvas.height = Math.max(canvas.offsetHeight * dpr, 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let field = new Float32Array(0);
    let raf = 0;
    let currentNode: ReturnType<typeof compileExpression> = null;
    let currentExpr = '';
    const scope = { x: 0, y: 0, z: 0 };

    const draw = (time: number) => {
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
      }

      const step = w / DEMO_CELLS_X;
      const rows = Math.ceil(h / step);
      const cols = DEMO_CELLS_X;
      const need = (cols + 1) * (rows + 1);
      if (field.length < need) field = new Float32Array(need);

      ctx.clearRect(0, 0, w, h);
      drawGridAndAxes(ctx, w, h, step, cols, rows, palette);

      if (currentNode) {
        const sweep = reduceMotion ? 0 : (time % SWEEP_PERIOD_MS) / SWEEP_PERIOD_MS;
        const z = Math.sin(sweep * Math.PI * 2) * DEMO_WORLD_HALF * 0.6;
        const scale = Math.min(w, h) / (2 * DEMO_WORLD_HALF);
        const cx = w / 2;
        const cy = h / 2;

        scope.z = z;
        for (let j = 0; j <= rows; j++) {
          scope.y = (cy - j * step) / scale;
          for (let i = 0; i <= cols; i++) {
            scope.x = (i * step - cx) / scale;
            const v = currentNode.evaluate(scope);
            field[j * (cols + 1) + i] = typeof v === 'number' && Number.isFinite(v) ? v : NaN;
          }
        }

        strokeContour(ctx, field, cols, rows, step, palette);
      }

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
