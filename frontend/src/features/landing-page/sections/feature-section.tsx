import { MonoChip, Section, SectionHeader } from '@/components/landing';
import { appearOnceViewport, fadeUp, staggerContainer } from '@/components/landing/motion-variants';
import { motion } from 'framer-motion';
import { Box, Brain, LineChart, Shapes, Share2, Zap, type LucideIcon } from 'lucide-react';

export interface ICapability {
  icon: LucideIcon;
  title: string;
  description: string;
  metric: string;
  color?: string;
}

const capabilities: ICapability[] = [
  {
    icon: LineChart,
    title: 'Interactive 2D graphing',
    description:
      'Plot functions, parametric equations and inequalities with real-time re-evaluation and draggable control points.',
    metric: '60 fps redraw',
    color: '#FF0000',
  },
  {
    icon: Box,
    title: '3D surface visualisation',
    description:
      'Render implicit surfaces, vector fields and parametric curves with orbit controls, wireframe mode and adjustable lighting.',
    metric: 'chunk-streamed',
    color: '#FFA500',
  },
  {
    icon: Shapes,
    title: 'Geometry construction',
    description:
      'Compose points, lines, circles, polygons and transformations; dependencies re-solve as you drag the parents.',
    metric: 'dependency graph',
    color: '#e2e200',
  },
  {
    icon: Zap,
    title: 'Real-time computation',
    description:
      'The solver runs in a Web Worker against a Rust/Wasm kernel, so the main thread never blocks on meshing.',
    metric: 'off-thread solver',
    color: '#008000',
  },
  {
    icon: Brain,
    title: 'Expression parser',
    description:
      'Standard notation lowered to a flat bytecode program — no string evaluation, no allocation on the hot path.',
    metric: '0 heap alloc / eval',
    color: '#0000FF',
  },
  {
    icon: Share2,
    title: 'Library & artifacts',
    description:
      'Persist sheets to a personal library, revisit any construction, share a link or export the frame as an image.',
    metric: 'per-account',
    color: '#800080',
  },
];

export function FeaturesSection() {
  return (
    <Section id='capabilities'>
      <SectionHeader
        index='04'
        label='Capabilities'
        title='Feature set'
        description='Everything below runs client-side. No server round trip sits between an edit and the rendered object.'
      />

      <motion.ul
        className='grid gap-4 overflow-hidden rounded sm:grid-cols-2 lg:grid-cols-3'
        initial='hidden'
        whileInView='visible'
        viewport={appearOnceViewport}
        variants={staggerContainer(0.08)}
      >
        {capabilities.map((c) => (
          <motion.li
            key={c.title}
            variants={fadeUp}
            style={
              {
                '--hover-color': c.color,
                '--hover-shadow': `0 5px 15px 2px color-mix(in srgb, ${c.color} 30%, transparent)`,
              } as React.CSSProperties
            }
            className='border-border group bg-background hover:bg-muted/40 relative flex flex-col gap-3 rounded border p-6 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-(--hover-shadow)'
          >
            <div className='flex items-center justify-between'>
              <span
                className={`border-border bg-muted/50 flex size-9 items-center justify-center rounded border transition-colors group-hover:border-(--hover-color)`}
              >
                <c.icon
                  className={`text-muted-foreground size-4 transition-colors group-hover:text-(--hover-color)`}
                />
              </span>
              <MonoChip>{c.metric}</MonoChip>
            </div>
            <h3 className='text-foreground text-sm font-semibold tracking-tight'>{c.title}</h3>
            <p className='text-muted-foreground text-xs leading-relaxed'>{c.description}</p>
          </motion.li>
        ))}
      </motion.ul>
    </Section>
  );
}
