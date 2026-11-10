'use client';

import { useEffect, useRef } from 'react';

const CELLS_X = 56;
const AXIS = 'rgba(82, 82, 91, 0.55)'; // zinc-600
const MINOR = 'rgba(39, 39, 42, 0.9)'; // zinc-800
const MAJOR = 'rgba(63, 63, 70, 0.75)'; // zinc-700
const CONTOUR = 'rgba(129, 140, 248, 0.9)'; // indigo-400
const CONTOUR_SOFT = 'rgba(99, 102, 241, 0.35)'; // indigo-500
const VERTEX = 'rgba(34, 211, 238, 0.8)'; // cyan-400

export default function AnimatedGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

    // Reused sample buffer: (CELLS_X + 1) * (rows + 1), grown on demand
    let field = new Float32Array(0);
    let frame = 0;
    let raf = 0;

    // Animated implicit field, roughly a breathing lemniscate blended with a wave
    const f = (x: number, y: number, t: number) =>
      (x * x + y * y) * (x * x + y * y) -
      3.2 * (x * x - y * y) -
      0.9 * Math.sin(x * 1.3 + t) * Math.cos(y * 1.3 - t * 0.6);

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      if (w === 0 || h === 0) {
        raf = requestAnimationFrame(draw);
        return;
      }

      const step = w / CELLS_X;
      const rows = Math.ceil(h / step);
      const cols = CELLS_X;
      const need = (cols + 1) * (rows + 1);
      if (field.length < need) field = new Float32Array(need);

      ctx.clearRect(0, 0, w, h);

      // Draw Gridlines
      ctx.lineWidth = 1;
      for (let i = 0; i <= cols; i++) {
        const x = Math.round(i * step) + 0.5;
        ctx.strokeStyle = i % 4 === 0 ? MAJOR : MINOR;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let j = 0; j <= rows; j++) {
        const y = Math.round(j * step) + 0.5;
        ctx.strokeStyle = j % 4 === 0 ? MAJOR : MINOR;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Draw axes
      const cx = w / 2;
      const cy = h * 0.42;
      ctx.strokeStyle = AXIS;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, Math.round(cy) + 0.5);
      ctx.lineTo(w, Math.round(cy) + 0.5);
      ctx.moveTo(Math.round(cx) + 0.5, 0);
      ctx.lineTo(Math.round(cx) + 0.5, h);
      ctx.stroke();

      // Sample the field on integer grid indices
      const t = reduceMotion ? 0 : frame * 0.012;
      const scale = 110;
      for (let j = 0; j <= rows; j++) {
        const my = (cy - j * step) / scale;
        for (let i = 0; i <= cols; i++) {
          const mx = (i * step - cx) / scale;
          field[j * (cols + 1) + i] = f(mx, my, t);
        }
      }

      // Marching squares: one segment per sign-changing cell
      ctx.lineJoin = 'round';
      for (let pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass === 0 ? CONTOUR_SOFT : CONTOUR;
        ctx.lineWidth = pass === 0 ? 5 : 1.5;
        ctx.beginPath();
        for (let j = 0; j < rows; j++) {
          for (let i = 0; i < cols; i++) {
            const i0 = j * (cols + 1) + i;
            const a = field[i0];
            const b = field[i0 + 1];
            const c = field[i0 + cols + 2];
            const d = field[i0 + cols + 1];
            const x0 = i * step;
            const y0 = j * step;

            // Linear root on each edge that changes sign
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
              // Dual vertex marker at the cell centroid of the crossings
              if (pass === 1 && (i + j) % 3 === 0) {
                ctx.save();
                ctx.fillStyle = VERTEX;
                ctx.fillRect((px[0] + px[1]) / 2 - 1, (py[0] + py[1]) / 2 - 1, 2, 2);
                ctx.restore();
              }
            }
          }
        }
        ctx.stroke();
      }

      frame++;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden='true'
      className='absolute inset-0 h-full w-full opacity-70'
    />
  );
}
