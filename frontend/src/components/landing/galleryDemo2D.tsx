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
  const paletteRef = useCanvasPalette();
  const fieldRef = useRef(new Float32Array(0));
  const nodeRef = useRef<ReturnType<typeof compileExpression>>(null);

  // The curve is static — redraw only when something actually changes
  const redraw = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    if (w === 0 || h === 0) return;

    const palette = paletteRef.current;
    const currentNode = nodeRef.current;
    const step = w / DEMO_CELLS_X;
    const rows = Math.ceil(h / step);
    const cols = DEMO_CELLS_X;
    const need = (cols + 1) * (rows + 1);
    if (fieldRef.current.length < need) fieldRef.current = new Float32Array(need);
    const field = fieldRef.current;

    if (currentNode) {
      const scale = Math.min(w, h) / (2 * DEMO_WORLD_HALF);
      const cx = w / 2;
      const cy = h / 2;
      const scope = { x: 0, y: 0 };
      for (let j = 0; j <= rows; j++) {
        scope.y = (cy - j * step) / scale;
        for (let i = 0; i <= cols; i++) {
          scope.x = (i * step - cx) / scale;
          const v = currentNode.evaluate(scope);
          field[j * (cols + 1) + i] = typeof v === 'number' && Number.isFinite(v) ? v : NaN;
        }
      }
    }

    ctx.clearRect(0, 0, w, h);
    drawGridAndAxes(ctx, w, h, step, cols, rows, palette);
    if (currentNode) strokeContour(ctx, field, cols, rows, step, palette);
  };

  // Canvas sizing: redraw on mount, on container resize, and when the site theme flips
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
      redraw();
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const paletteObserver = new MutationObserver(redraw);
    paletteObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      resizeObserver.disconnect();
      paletteObserver.disconnect();
    };
  }, [paletteRef]);

  // Recompile and redraw whenever the preset's expression changes
  useEffect(() => {
    nodeRef.current = compileExpression(expression);
    redraw();
  }, [expression]);

  return <canvas ref={canvasRef} aria-hidden='true' className='block h-full w-full' />;
}
