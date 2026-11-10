'use client';

import { useEffect, useRef } from 'react';

const ZINC_800 = 'rgba(39, 39, 42, 1)';
const ZINC_700 = 'rgba(63, 63, 70, 1)';
const ZINC_500 = 'rgba(113, 113, 122, 1)';
const INDIGO = 'rgba(129, 140, 248, 1)';
const INDIGO_SOFT = 'rgba(99, 102, 241, 0.18)';
const CYAN = 'rgba(34, 211, 238, 1)';

const STAGE_LABELS = [
  'f(x, y) = 0  sampling',
  'interval pruning',
  'dual vertex extraction',
  'orbit / meshed',
];

const f2d = (x: number, y: number) => x * x * x * x + y * y * y * y - 2.2 * (x * x + y * y) + 1.1;

function cellBound(x0: number, y0: number, s: number) {
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i <= 2; i++) {
    for (let j = 0; j <= 2; j++) {
      const v = f2d(x0 + (i * s) / 2, y0 + (j * s) / 2);
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
  }
  return [lo, hi] as const;
}

export default function PipelineDemo({ step }: { step: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stepRef = useRef(step);
  stepRef.current = step;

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
    let frame = 0;
    let raf = 0;

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      if (w === 0 || h === 0) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const t = reduceMotion ? 0 : frame * 0.016;
      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) / 4.6;
      const toPx = (x: number, y: number) => [cx + x * scale, cy - y * scale] as const;
      const stage = stepRef.current;

      ctx.clearRect(0, 0, w, h);

      // Backdrop lattice, shared by every stage.
      ctx.lineWidth = 1;
      ctx.strokeStyle = ZINC_800;
      const g = scale / 2;
      for (let x = cx % g; x <= w; x += g) {
        ctx.beginPath();
        ctx.moveTo(Math.round(x) + 0.5, 0);
        ctx.lineTo(Math.round(x) + 0.5, h);
        ctx.stroke();
      }
      for (let y = cy % g; y <= h; y += g) {
        ctx.beginPath();
        ctx.moveTo(0, Math.round(y) + 0.5);
        ctx.lineTo(w, Math.round(y) + 0.5);
        ctx.stroke();
      }
      ctx.strokeStyle = ZINC_700;
      ctx.beginPath();
      ctx.moveTo(0, Math.round(cy) + 0.5);
      ctx.lineTo(w, Math.round(cy) + 0.5);
      ctx.moveTo(Math.round(cx) + 0.5, 0);
      ctx.lineTo(Math.round(cx) + 0.5, h);
      ctx.stroke();

      if (stage === 3) {
        // Stage 4: orbiting wireframe torus.
        const R = 1.3;
        const r = 0.5;
        const ay = t * 0.6;
        const ax = 0.52;
        const project = (u: number, v: number) => {
          const px = (R + r * Math.cos(v)) * Math.cos(u);
          const py = (R + r * Math.cos(v)) * Math.sin(u);
          const pz = r * Math.sin(v);
          const x1 = px * Math.cos(ay) - py * Math.sin(ay);
          const y1 = px * Math.sin(ay) + py * Math.cos(ay);
          const y2 = y1 * Math.cos(ax) - pz * Math.sin(ax);
          const z2 = y1 * Math.sin(ax) + pz * Math.cos(ax);
          return { sx: cx + x1 * scale, sy: cy - y2 * scale, depth: z2 };
        };
        const U = 44;
        const V = 18;
        for (let i = 0; i < U; i++) {
          for (let j = 0; j < V; j++) {
            const a = project((i / U) * Math.PI * 2, (j / V) * Math.PI * 2);
            const b = project(((i + 1) / U) * Math.PI * 2, (j / V) * Math.PI * 2);
            const c = project((i / U) * Math.PI * 2, ((j + 1) / V) * Math.PI * 2);
            const near = (a.depth + 1) / 2;
            ctx.strokeStyle = `rgba(129, 140, 248, ${0.12 + near * 0.5})`;
            ctx.lineWidth = 0.6 + near * 0.8;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(c.sx, c.sy);
            ctx.stroke();
          }
        }
        ctx.fillStyle = ZINC_500;
        ctx.font = '10px ui-monospace, SFMono-Regular, monospace';
        ctx.fillText(STAGE_LABELS[3], 12, h - 12);
        frame++;
        raf = requestAnimationFrame(draw);
        return;
      }

      // Stage 2: quadtree pruning driven by interval bounds.
      if (stage >= 1) {
        const maxDepth = 4;
        const reveal = reduceMotion ? maxDepth : 1 + ((t * 1.2) % (maxDepth + 1));
        const subdivide = (x0: number, y0: number, size: number, depth: number) => {
          const [lo, hi] = cellBound(x0, y0, size);
          const [sx, sy] = toPx(x0, y0 + size);
          if (!(lo <= 0 && hi >= 0)) {
            ctx.strokeStyle = 'rgba(63, 63, 70, 0.6)';
            ctx.lineWidth = 1;
            ctx.strokeRect(sx, sy, size * scale, size * scale);
            return;
          }
          if (depth >= Math.floor(reveal)) {
            ctx.fillStyle = INDIGO_SOFT;
            ctx.fillRect(sx, sy, size * scale, size * scale);
            ctx.strokeStyle = 'rgba(129, 140, 248, 0.55)';
            ctx.lineWidth = 1;
            ctx.strokeRect(sx, sy, size * scale, size * scale);
            return;
          }
          const half = size / 2;
          subdivide(x0, y0, half, depth + 1);
          subdivide(x0 + half, y0, half, depth + 1);
          subdivide(x0, y0 + half, half, depth + 1);
          subdivide(x0 + half, y0 + half, half, depth + 1);
        };
        subdivide(-2, -2, 4, 0);
      }

      // Stages 1 and 3: the contour itself, by marching squares.
      const res = 72;
      const cell = 4 / res;
      const sweep = stage === 0 && !reduceMotion ? ((t * 0.35) % 1.2) - 0.1 : 1.2;

      ctx.lineCap = 'round';
      for (let i = 0; i < res; i++) {
        for (let j = 0; j < res; j++) {
          const x0 = -2 + i * cell;
          const y0 = -2 + j * cell;
          const a = f2d(x0, y0);
          const b = f2d(x0 + cell, y0);
          const c = f2d(x0 + cell, y0 + cell);
          const d = f2d(x0, y0 + cell);

          const pts: number[][] = [];
          if (a * b < 0) pts.push([x0 + (a / (a - b)) * cell, y0]);
          if (b * c < 0) pts.push([x0 + cell, y0 + (b / (b - c)) * cell]);
          if (d * c < 0) pts.push([x0 + (d / (d - c)) * cell, y0 + cell]);
          if (a * d < 0) pts.push([x0, y0 + (a / (a - d)) * cell]);
          if (pts.length < 2) continue;

          // Stage 1 sweeps the contour in from the left as the equation is "typed".
          if ((pts[0][0] + 2) / 4 > sweep) continue;

          const [ax1, ay1] = toPx(pts[0][0], pts[0][1]);
          const [bx1, by1] = toPx(pts[1][0], pts[1][1]);
          ctx.strokeStyle = stage === 2 ? 'rgba(129, 140, 248, 0.45)' : INDIGO;
          ctx.lineWidth = stage === 2 ? 1 : 1.8;
          ctx.beginPath();
          ctx.moveTo(ax1, ay1);
          ctx.lineTo(bx1, by1);
          ctx.stroke();

          // Stage 3: one dual vertex per crossing cell.
          if (stage === 2 && (i + j) % 2 === 0) {
            ctx.fillStyle = CYAN;
            ctx.fillRect((ax1 + bx1) / 2 - 1.5, (ay1 + by1) / 2 - 1.5, 3, 3);
          }
        }
      }

      ctx.fillStyle = ZINC_500;
      ctx.font = '10px ui-monospace, SFMono-Regular, monospace';
      ctx.fillText(STAGE_LABELS[stage] ?? '', 12, h - 12);

      frame++;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden='true' className='h-full w-full' />;
}
