'use client';

import { ArrowUpRight, Check, Copy } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { MonoChip, Section, SectionHeader } from './landing-primitives';

interface Preset {
  name: string;
  expression: string;
  kind: string;
  tags: string[];
  note: string;
}

const presets: Preset[] = [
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

function workspaceHref(expr: string) {
  return `/workspace?expr=${encodeURIComponent(expr)}&dim=3`;
}

export function PresetGallery() {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (preset: Preset) => {
    try {
      await navigator.clipboard.writeText(preset.expression);
      setCopied(preset.name);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  };

  return (
    <Section id='presets'>
      <SectionHeader
        index='02'
        label='Preset gallery'
        title='Load a classical surface and start from a known object'
        description='Each entry carries its definition in the engine’s own syntax. Open it in the workspace, or copy the expression into your own sheet.'
      />

      <ul className='grid gap-px overflow-hidden rounded border border-zinc-800 bg-zinc-800 sm:grid-cols-2 lg:grid-cols-4'>
        {presets.map((preset) => (
          <li key={preset.name} className='group relative flex flex-col bg-zinc-950 p-5'>
            <div className='flex items-start justify-between gap-2'>
              <h3 className='text-sm font-semibold tracking-tight text-zinc-100'>{preset.name}</h3>
              <button
                type='button'
                onClick={() => copy(preset)}
                aria-label={`Copy the definition of ${preset.name}`}
                className='shrink-0 cursor-pointer rounded border border-zinc-800 p-1 text-zinc-500 transition-colors hover:border-zinc-700 hover:text-zinc-200'
              >
                {copied === preset.name ? (
                  <Check className='size-3 text-emerald-400' />
                ) : (
                  <Copy className='size-3' />
                )}
              </button>
            </div>

            <p className='mt-1 font-mono text-[10px] tracking-[0.12em] text-zinc-600 uppercase'>
              {preset.kind}
            </p>

            <code className='mt-4 block overflow-x-auto rounded border border-zinc-900 bg-zinc-900/40 px-2.5 py-2 font-mono text-[11px] leading-relaxed whitespace-nowrap text-indigo-300/90'>
              {preset.expression} = 0
            </code>

            <p className='mt-3 flex-1 text-xs leading-relaxed text-zinc-500'>{preset.note}</p>

            <div className='mt-4 flex flex-wrap items-center gap-1.5'>
              {preset.tags.map((tag) => (
                <MonoChip key={tag}>{tag}</MonoChip>
              ))}
            </div>

            <Link
              href={workspaceHref(preset.expression)}
              className='mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-400 transition-colors group-hover:text-indigo-300'
            >
              Open in workspace
              <ArrowUpRight className='size-3' />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
