'use client';

import { cn } from '@/lib/utils';
import { ArrowRight, Compass, FolderOpen, PenTool, ToggleRight } from 'lucide-react';
import { useState } from 'react';

const steps = [
  {
    step: '01',
    icon: PenTool,
    title: 'Input Expressions',
    description:
      'Type mathematical expressions using an intuitive input panel. Support for functions, parametric equations, and more.',
    details:
      'Start with a clean expression editor. Type f(x) = sin(x), define parameters, and see instant visual feedback as you type.',
  },
  {
    step: '02',
    icon: Compass,
    title: 'Construct Geometry',
    description:
      'Use point, line, circle, polygon, and transformation tools to build geometric constructions interactively.',
    details:
      'Switch to geometry mode and use our intuitive toolbar. Click to place points, draw lines, create circles—everything snaps intelligently.',
  },
  {
    step: '03',
    icon: ToggleRight,
    title: 'Switch 2D & 3D',
    description:
      'Seamlessly toggle between 2D and 3D modes. Your expressions adapt intelligently to the new dimension.',
    details:
      'Hit the 2D/3D toggle button. Your 2D curves instantly become 3D surfaces. Rotate, zoom, and explore from every angle.',
  },
  {
    step: '04',
    icon: FolderOpen,
    title: 'Save to Library',
    description:
      'Save your work to a personal library. Organize, revisit, and share your mathematical creations.',
    details:
      'Save your work with one click. Access your projects anytime, share via link, or export as high-resolution images.',
  },
];

export function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);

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

        {/* Desktop: Two-column layout */}
        <div className='hidden gap-12 lg:grid lg:grid-cols-2'>
          {/* Left: Steps Navigation */}
          <div className='flex flex-col gap-3'>
            {steps.map((step, index) => (
              <button
                key={step.step}
                onClick={() => setActiveStep(index)}
                className={cn(
                  'group relative flex gap-4 rounded-xl border p-4 text-left transition-all duration-200',
                  activeStep === index
                    ? 'border-primary bg-primary/5 shadow-md'
                    : 'border-border/60 bg-card hover:border-border hover:bg-accent/30',
                )}
              >
                {/* Connecting line */}
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      'absolute top-full left-8 h-2 w-0.5 transition-colors duration-200',
                      activeStep >= index + 1 ? 'bg-primary' : 'bg-border/40',
                    )}
                    style={{
                      height: '48px',
                    }}
                  />
                )}

                {/* Icon */}
                <div className='relative shrink-0'>
                  <div
                    className={cn(
                      'flex size-12 items-center justify-center rounded-lg border-2 transition-all duration-200',
                      activeStep === index
                        ? 'border-primary bg-primary/10'
                        : 'border-border/60 bg-card group-hover:border-border',
                    )}
                  >
                    <step.icon
                      className={cn(
                        'size-5 transition-colors duration-200',
                        activeStep === index ? 'text-primary' : 'text-foreground',
                      )}
                    />
                  </div>
                </div>

                {/* Content */}
                <div className='min-w-0 flex-1'>
                  <div className='text-primary text-xs font-bold tracking-widest uppercase'>
                    Step {step.step}
                  </div>
                  <h3 className='text-foreground mt-1 font-semibold'>{step.title}</h3>
                  <p className='text-muted-foreground mt-1 line-clamp-2 text-sm'>
                    {step.description}
                  </p>
                </div>

                {/* Arrow indicator */}
                <ArrowRight
                  className={cn(
                    'size-4 shrink-0 transition-all duration-200',
                    activeStep === index ? 'text-primary translate-x-1' : 'text-muted-foreground',
                  )}
                />
              </button>
            ))}
          </div>

          {/* Right: Step Details */}
          <div className='border-border/60 bg-card flex flex-col rounded-xl border p-8'>
            <div className='from-primary/5 to-primary/0 relative mb-6 overflow-hidden rounded-lg bg-linear-to-br p-6'>
              <div className='flex items-start gap-4'>
                <div className='bg-primary/10 flex size-16 shrink-0 items-center justify-center rounded-xl'>
                  {(() => {
                    const IconComponent = steps[activeStep].icon;
                    return <IconComponent className='text-primary size-8' />;
                  })()}
                </div>
                <div className='flex-1'>
                  <h3 className='text-foreground text-2xl font-bold'>{steps[activeStep].title}</h3>
                  <p className='text-muted-foreground mt-2 text-sm'>
                    Step {steps[activeStep].step} of {steps.length}
                  </p>
                </div>
              </div>
            </div>

            <p className='text-muted-foreground text-base leading-relaxed'>
              {steps[activeStep].details}
            </p>

            {/* Progress indicator */}
            <div className='mt-8 flex gap-2'>
              {steps.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveStep(index)}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-200',
                    activeStep === index ? 'bg-primary w-8' : 'bg-border/40 hover:bg-border w-2',
                  )}
                  aria-label={`Go to step ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Mobile: Vertical Stack */}
        <div className='grid gap-6 sm:grid-cols-2 lg:hidden'>
          {steps.map((step, index) => (
            <div key={step.step} className='relative flex flex-col items-center text-center'>
              <div className='text-primary mb-4 text-xs font-bold tracking-widest uppercase'>
                Step {step.step}
              </div>
              <div className='border-border bg-card hover:border-border mb-4 flex size-14 items-center justify-center rounded-xl border shadow-sm transition-all duration-200 hover:shadow-md'>
                <step.icon className='text-foreground size-6' />
              </div>
              <h3 className='text-foreground mb-2 text-base font-semibold'>{step.title}</h3>
              <p className='text-muted-foreground text-sm leading-relaxed'>{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
