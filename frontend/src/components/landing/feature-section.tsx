import { Box, Brain, LineChart, Shapes, Share2, Zap, type LucideIcon } from 'lucide-react';
import { MonoChip, Section, SectionHeader } from './landing-primitives';

interface Capability {
  icon: LucideIcon;
  title: string;
  description: string;
  metric: string;
}

const capabilities: Capability[] = [
  {
    icon: LineChart,
    title: 'Interactive 2D graphing',
    description:
      'Plot functions, parametric equations and inequalities with real-time re-evaluation and draggable control points.',
    metric: '60 fps redraw',
  },
  {
    icon: Box,
    title: '3D surface visualisation',
    description:
      'Render implicit surfaces, vector fields and parametric curves with orbit controls, wireframe mode and adjustable lighting.',
    metric: 'chunk-streamed',
  },
  {
    icon: Shapes,
    title: 'Geometry construction',
    description:
      'Compose points, lines, circles, polygons and transformations; dependencies re-solve as you drag the parents.',
    metric: 'dependency graph',
  },
  {
    icon: Zap,
    title: 'Real-time computation',
    description:
      'The solver runs in a Web Worker against a Rust/Wasm kernel, so the main thread never blocks on meshing.',
    metric: 'off-thread solver',
  },
  {
    icon: Brain,
    title: 'Expression parser',
    description:
      'Standard notation lowered to a flat bytecode program — no string evaluation, no allocation on the hot path.',
    metric: '0 heap alloc / eval',
  },
  {
    icon: Share2,
    title: 'Library & artifacts',
    description:
      'Persist sheets to a personal library, revisit any construction, share a link or export the frame as an image.',
    metric: 'per-account',
  },
];

export function FeaturesSection() {
  return (
    <Section id='capabilities'>
      <SectionHeader
        index='04'
        label='Capabilities'
        title='An instrument set, not a toy'
        description='Everything below runs client-side. No server round trip sits between an edit and the rendered object.'
      />

      <ul className='grid gap-px overflow-hidden rounded border border-zinc-800 bg-zinc-800 sm:grid-cols-2 lg:grid-cols-3'>
        {capabilities.map((c) => (
          <li
            key={c.title}
            className='group flex flex-col gap-3 bg-zinc-950 p-6 transition-colors hover:bg-zinc-900/50'
          >
            <div className='flex items-center justify-between'>
              <span className='flex size-9 items-center justify-center rounded border border-zinc-800 bg-zinc-900 transition-colors group-hover:border-indigo-500/40'>
                <c.icon className='size-4 text-zinc-400 transition-colors group-hover:text-indigo-400' />
              </span>
              <MonoChip>{c.metric}</MonoChip>
            </div>
            <h3 className='text-sm font-semibold tracking-tight text-zinc-100'>{c.title}</h3>
            <p className='text-xs leading-relaxed text-zinc-500'>{c.description}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
