'use client';

import { Compass, FolderOpen, PenTool, ToggleRight } from 'lucide-react';

const guideItems = [
  {
    step: '01',
    icon: PenTool,
    title: 'Input Expressions',
    description:
      'Type mathematical expressions using an intuitive input panel. Support for functions, parametric equations, and more.',
  },
  {
    step: '02',
    icon: Compass,
    title: 'Construct Geometry',
    description:
      'Use point, line, circle, polygon, and transformation tools to build geometric constructions interactively.',
  },
  {
    step: '03',
    icon: ToggleRight,
    title: 'Switch 2D & 3D',
    description:
      'Seamlessly toggle between 2D and 3D modes. Your expressions adapt intelligently to the new dimension.',
  },
  {
    step: '04',
    icon: FolderOpen,
    title: 'Save to Library',
    description:
      'Save your work to a personal library. Organize, revisit, and share your mathematical creations.',
  },
];

export function HowItWorksSection() {
  return (
    <section className='border-border/60 bg-muted/30 border-t py-20 lg:py-28'>
      <div className='mx-auto max-w-7xl px-4 lg:px-6'>
        <div className='mx-auto mb-16 max-w-2xl text-center'>
          <h2 className='text-foreground text-3xl font-bold tracking-tight text-balance sm:text-4xl'>
            How it works
          </h2>
          <p className='text-muted-foreground mt-4 text-lg leading-relaxed text-pretty'>
            From input to insight in four simple steps
          </p>
        </div>
        <div className='grid gap-8 sm:grid-cols-2 lg:grid-cols-4'>
          {guideItems.map((guideItem) => (
            <div key={guideItem.step} className='relative flex flex-col items-center text-center'>
              <div className='text-primary mb-4 text-xs font-bold tracking-widest uppercase'>
                Step {guideItem.step}
              </div>
              <div className='border-border bg-card mb-4 flex size-14 items-center justify-center rounded-xl border shadow-sm'>
                <guideItem.icon className='text-foreground size-6' />
              </div>
              <h3 className='text-foreground mb-2 text-base font-semibold'>{guideItem.title}</h3>
              <p className='text-muted-foreground text-sm leading-relaxed'>
                {guideItem.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
