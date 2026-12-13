'use client';

import {
  GalleryBar,
  GalleryBox,
  GalleryDemo,
  Section,
  SectionHeader,
  VerticalGlide,
  appearOnceViewport,
  fadeInLeft,
  fadeInRight,
} from '@/components/landing';
import type { Dimension } from '@/interface';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { Orbit, Spline } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface IPreset {
  name: string;
  expression: string;
  kind: string;
  tags: string[];
  note: string;
}

const presets2D: IPreset[] = [
  {
    name: 'Circle',
    expression: 'x^2 + y^2 - 4',
    kind: 'Conic · degree 2',
    tags: ['closed', 'genus 0'],
    note: 'The simplest level set — every gradient points straight outward from the origin.',
  },
  {
    name: 'Ellipse',
    expression: 'x^2 / 4 + y^2 - 1',
    kind: 'Conic · degree 2',
    tags: ['closed', 'anisotropic'],
    note: 'Weighting one axis more than the other stretches the same circle into an ellipse.',
  },
  {
    name: 'Hyperbola',
    expression: 'x^2 - y^2 - 1',
    kind: 'Conic · degree 2',
    tags: ['open', 'two branches'],
    note: 'One sign flip turns a closed curve into two unbounded branches.',
  },
  {
    name: 'Lemniscate of Bernoulli',
    expression: '(x^2 + y^2)^2 - 2 * (x^2 - y^2)',
    kind: 'Quartic · degree 4',
    tags: ['figure-8', 'self-intersecting'],
    note: 'The curve crosses itself at the origin — one cell straddles two sign changes at once.',
  },
  {
    name: 'Folium of Descartes',
    expression: 'x^3 + y^3 - 3 * x * y',
    kind: 'Cubic · degree 3',
    tags: ['loop', 'asymptote'],
    note: 'Descartes, 1638. The loop and the diagonal asymptote fall out of the same cubic.',
  },
  {
    name: 'Cosine band',
    expression: 'y - cos(x) * 1.5',
    kind: 'Explicit · trigonometric',
    tags: ['periodic', 'unbounded'],
    note: 'Not implicit at all — y is simply solved for, the degenerate case of the same solver.',
  },
  {
    name: 'Sin band',
    expression: 'y - sin(x) * 1.5',
    kind: 'Explicit · trigonometric',
    tags: ['periodic', 'unbounded'],
    note: 'Not implicit at all — y is simply solved for, the degenerate case of the same solver.',
  },
];

const presets3D: IPreset[] = [
  {
    name: 'Sphere',
    expression: 'x^2 + y^2 + z^2 - 4',
    kind: 'Quadric · degree 2',
    tags: ['genus 0', 'closed'],
    note: 'The canonical smoke test: a single convex shell, exact normals everywhere.',
  },
  {
    name: 'Torus',
    expression: '(x^2 + y^2 + z^2 + 8)^2 - 36 * (x^2 + y^2)',
    kind: 'Quartic · degree 4',
    tags: ['genus 1', 'R=3, r=1'],
    note: 'Expanded form avoids a square root, so interval bounds stay tight.',
  },
  {
    name: 'Gyroid',
    expression: 'sin(x)*cos(y) + sin(y)*cos(z) + sin(z)*cos(x)',
    kind: 'Triply periodic minimal surface',
    tags: ['infinite', 'non-orientable cells'],
    note: 'Schoen 1970. Stresses the octree: every cell near the lattice contains a root.',
  },
  {
    name: 'Schwarz P',
    expression: 'cos(x) + cos(y) + cos(z)',
    kind: 'Minimal surface · periodic',
    tags: ['cubic cell', 'separating'],
    note: 'Partitions space into two congruent labyrinths — a clean watertightness test.',
  },
  {
    name: 'Schwarz D (diamond)',
    expression:
      'sin(x)*sin(y)*sin(z) + sin(x)*cos(y)*cos(z) + cos(x)*sin(y)*cos(z) + cos(x)*cos(y)*sin(z)',
    kind: 'Minimal surface · periodic',
    tags: ['tetrahedral', 'thin features'],
    note: 'Narrow necks expose under-sampling at low octree depth.',
  },
  {
    name: 'Cayley cubic',
    expression: '4 * (x^2 + y^2 + z^2) + 16 * x * y * z - 1',
    kind: 'Cubic · 4 nodal points',
    tags: ['singular', 'degree 3'],
    note: 'Four isolated singularities: QEF rank detection decides the vertex placement.',
  },
  {
    name: 'Goursat quartic',
    expression: 'x^4 + y^4 + z^4 - 2',
    kind: 'Quartic · degree 4',
    tags: ['convex', 'flat faces'],
    note: 'Near-planar regions with high curvature edges — ideal for QEF sharpness.',
  },
  {
    name: 'Heart surface',
    expression: '(2*x^2 + y^2 + z^2 - 1)^3 - 0.1 * x^2 * z^3 - y^2 * z^3',
    kind: 'Sextic · degree 6',
    tags: ['crease', 'genus 0'],
    note: 'Taubin 1993. A sharp crease at the top tests edge-vertex root refinement.',
  },
];

function workspaceHref(expr: string, dimension: Dimension) {
  return `/workspace?expr=${encodeURIComponent(expr)}&dim=${dimension === '3D' ? 3 : 2}`;
}

const DIMENSION_TABS: { id: Dimension; label: string; icon: typeof Orbit }[] = [
  { id: '2D', label: '2D curves', icon: Spline },
  { id: '3D', label: '3D surfaces', icon: Orbit },
];

const AUTO_CYCLE_MS = 3000;
const BAR_HEIGHT = 72;
const BAR_GAP = 10;
const DEFAULT_LIST_HEIGHT = 416; // used only until the demo panel is first measured

export function PresetGallery() {
  const [dimension, setDimension] = useState<Dimension>('3D');
  const [activeIndex, setActiveIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const presets = dimension === '3D' ? presets3D : presets2D;
  const current = presets[activeIndex];

  const copy = async (preset: IPreset) => {
    try {
      await navigator.clipboard.writeText(preset.expression);
      setCopied(preset.name);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  };

  const selectDimension = (next: Dimension) => {
    if (next === dimension) return;
    setDimension(next);
    setActiveIndex(0);
    setExpanded(false);
  };

  const expand = (index: number) => {
    setActiveIndex(index);
    setExpanded(true);
  };

  const collapse = () => setExpanded(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveIndex((i) => (i + 1) % presets.length);
      setExpanded(true);
    }, AUTO_CYCLE_MS);
    return () => window.clearInterval(id);
  }, [activeIndex, dimension, presets.length]);

  const demoRef = useRef<HTMLDivElement>(null);
  const [demoHeight, setDemoHeight] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = demoRef.current;
    if (!el) return;
    const measure = () => setDemoHeight(el.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Section id='presets'>
      <SectionHeader
        label='Preset gallery'
        title='Load a classical surface and start from a known object'
        description='Each entry carries its definition in the engine’s own syntax. Open it in the workspace, or copy the expression into your own sheet.'
      />
      {/* Dimension tabs */}
      <nav
        aria-label='Equation dimension'
        className='border-border mb-6 flex items-center gap-1 self-start rounded border p-1 sm:w-fit'
      >
        {DIMENSION_TABS.map((tab) => {
          const isActive = tab.id === dimension;
          return (
            <button
              key={tab.id}
              type='button'
              onClick={() => selectDimension(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex flex-1 cursor-pointer items-center justify-center gap-2 rounded px-4 py-1.5 font-mono text-xs transition-colors sm:flex-none',
                isActive
                  ? 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                  : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground',
              )}
            >
              <tab.icon className='size-3.5' />
              {tab.label}
            </button>
          );
        })}
      </nav>

      <div className='grid gap-6 lg:grid-cols-2 lg:gap-8'>
        {/* Demo viewport */}
        <motion.div
          ref={demoRef}
          className='flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start'
          initial='hidden'
          whileInView='visible'
          viewport={appearOnceViewport}
          variants={fadeInLeft}
        >
          <div className='border-border bg-background overflow-hidden rounded border'>
            <div className='border-border flex items-center justify-between border-b px-4 py-2.5'>
              <span className='text-muted-foreground font-mono text-[11px] tracking-wide'>
                {current.name}
              </span>
            </div>
            <div className='aspect-4/3 w-full'>
              <GalleryDemo expression={current.expression} dimension={dimension} />
            </div>
          </div>
        </motion.div>

        {/* Gallery list */}
        <motion.div
          className='relative flex flex-col'
          style={{ height: demoHeight ?? DEFAULT_LIST_HEIGHT }}
          initial='hidden'
          whileInView='visible'
          viewport={appearOnceViewport}
          variants={fadeInRight}
        >
          <AnimatePresence>
            {expanded && (
              <motion.div
                key={current.name}
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className='bg-background absolute inset-x-0 top-0 z-10 rounded border-3 border-indigo-500/40 p-5 shadow-lg'
              >
                <GalleryBox
                  {...current}
                  copied={copied}
                  copy={copy}
                  workspaceHref={(expr) => workspaceHref(expr, dimension)}
                  onCollapse={collapse}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <VerticalGlide
            items={presets.map((preset, index) => (
              <GalleryBar
                key={preset.name}
                preset={preset}
                active={index === activeIndex}
                onExpand={() => expand(index)}
              />
            ))}
            itemHeight={BAR_HEIGHT}
            gap={BAR_GAP}
            activeIndex={activeIndex}
            className='h-full'
          />
        </motion.div>
      </div>
    </Section>
  );
}
