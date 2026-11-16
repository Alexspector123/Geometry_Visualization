'use client';

import { GalleryBox, Section, SectionHeader } from '@/components/landing';
import { useState } from 'react';

export interface IPreset {
  name: string;
  expression: string;
  kind: string;
  tags: string[];
  note: string;
}

const presets: IPreset[] = [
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

  const copy = async (preset: IPreset) => {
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

      <ul className='border-border bg-border grid gap-px overflow-hidden rounded border sm:grid-cols-2 lg:grid-cols-4'>
        {presets.map((preset) => (
          <li key={preset.name} className='group bg-background relative flex flex-col p-5'>
            <GalleryBox {...preset} copied={copied} copy={copy} workspaceHref={workspaceHref} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
