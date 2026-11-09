'use client';

import { cn } from '@/lib/utils';
import { Box, Brain, LineChart, Shapes, Share2, Zap } from 'lucide-react';

const featureItems = [
  {
    icon: LineChart,
    title: 'Interactive 2D Graphing',
    description:
      'Plot functions, parametric equations, inequalities, and more with real-time rendering and dynamic point dragging.',
    color: 'text-primary',
    bg: 'bg-primary/8',
    highlight: 'Instant visualization',
  },
  {
    icon: Box,
    title: '3D Surface Visualization',
    description:
      'Render 3D surfaces, vectors, and parametric curves with orbit controls, wireframe mode, and adjustable lighting.',
    color: 'text-emerald-600',
    bg: 'bg-emerald-500/8',
    highlight: 'Rotate & explore',
  },
  {
    icon: Shapes,
    title: 'Geometry Construction',
    description:
      'Build geometric constructions with points, lines, circles, polygons, and transformations in a GeoGebra-style interface.',
    color: 'text-amber-600',
    bg: 'bg-amber-500/8',
    highlight: 'Precise tools',
  },
  {
    icon: Share2,
    title: 'Save & Share Your Work',
    description:
      'Save your graphs and constructions to your personal library. Share projects with a link or export as images.',
    color: 'text-rose-600',
    bg: 'bg-rose-500/8',
    highlight: 'Collaborate easily',
  },
  {
    icon: Zap,
    title: 'Real-Time Computation',
    description:
      'Experience lightning-fast mathematical computations with advanced algorithms that handle complex expressions effortlessly.',
    color: 'text-yellow-600',
    bg: 'bg-yellow-500/8',
    highlight: 'Blazing fast',
  },
  {
    icon: Brain,
    title: 'Smart Expression Parser',
    description:
      'Write math your way. Supports standard notation, LaTeX syntax, and intelligent equation interpretation.',
    color: 'text-purple-600',
    bg: 'bg-purple-500/8',
    highlight: 'Natural syntax',
  },
];

export function FeaturesSection() {
  return (
    <section id='features' className='border-border/60 bg-background border-t py-20 lg:py-28'>
      <div className='mx-auto max-w-7xl px-4 lg:px-6'>
        <div className='mx-auto mb-16 max-w-2xl text-center'>
          <h2 className='text-foreground text-3xl font-bold tracking-tight text-balance sm:text-4xl'>
            Everything you need to explore math
          </h2>
          <p className='text-muted-foreground mt-4 text-lg leading-relaxed text-pretty'>
            Powerful tools for visualization, construction, and collaboration -- all in your
            browser.
          </p>
        </div>
        <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
          {featureItems.map((feature, index) => (
            <div
              key={index}
              className='group border-border/60 bg-card hover:border-border relative overflow-hidden rounded-xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg'
            >
              <div
                className='absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-5'
                style={{
                  background: `linear-gradient(135deg, var(--primary), var(--primary))`,
                }}
              />
              <div
                className={cn(
                  'mb-4 flex size-11 items-center justify-center rounded-lg',
                  feature.bg,
                )}
              >
                <feature.icon className={cn('size-5', feature.color)} />
              </div>
              <h3 className='text-foreground mb-2 text-base font-semibold'>{feature.title}</h3>
              <p className='text-muted-foreground text-sm leading-relaxed'>{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
