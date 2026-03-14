'use client';

import { cn } from '@/lib/utils';
import { Box, LineChart, Shapes, Share2 } from 'lucide-react';

const featureItems = [
  {
    title: 'Interactive 2D Graphing',
    description:
      'Plot functions, parametric equations, inequalities, and more with real-time rendering and dynamic point dragging.',
    color: 'text-primary',
    bg: 'bg-primary/8',
    icon: LineChart,
  },
  {
    title: '3D Surface Visualization',
    description:
      'Render 3D surfaces, vectors, and parametric curves with orbit controls, wireframe mode, and adjustable lighting.',
    color: 'text-emerald-600',
    bg: 'bg-emerald-500/8',
    icon: Box,
  },
  {
    title: 'Geometry Construction',
    description:
      'Build geometric constructions with points, lines, circles, polygons, and transformations in a GeoGebra-style interface.',
    color: 'text-amber-600',
    bg: 'bg-amber-500/8',
    icon: Shapes,
  },
  {
    title: 'Save & Share Your Work',
    description:
      'Save your graphs and constructions to your personal library. Share projects with a link or export as images.',
    color: 'text-rose-600',
    bg: 'bg-rose-500/8',
    icon: Share2,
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
        <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-4'>
          {featureItems.map((feature, index) => (
            <div
              key={index}
              className='group border-border/60 bg-card hover:border-border relative rounded-xl border p-6 transition-all duration-200 hover:shadow-md'
            >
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
