'use client';

import {
  DimensionSwitch,
  GalleryBar,
  GalleryBox,
  GalleryDemo,
  Section,
  VerticalGlide,
  appearOnceViewport,
  fadeInLeft,
  fadeInRight,
} from '@/components/landing';
import type { Dimension } from '@/interface';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useLayoutEffect, useRef, useState } from 'react';
import type { IPreset } from './gallery-presets';
import { BAR_GAP, BAR_HEIGHT, usePresetGallery } from './use-preset-gallery';

export type { IPreset } from './gallery-presets';

function workspaceHref(expression: string, dimension: Dimension) {
  return `/workspace?expr=${encodeURIComponent(expression)}&dim=${dimension === '3D' ? 3 : 2}`;
}

const DEFAULT_LIST_HEIGHT = 416; // used only until the demo panel is first measured

function DemoPanel({
  preset,
  dimension,
  panelRef,
}: {
  preset: IPreset;
  dimension: Dimension;
  panelRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <figure
      ref={panelRef}
      className='bg-background border-border text-foreground m-0 overflow-hidden rounded-lg border'
    >
      <div className='border-border flex items-baseline justify-between gap-3 border-b px-4 py-3'>
        <span className='text-[0.9375rem] font-semibold tracking-tight'>{preset.name}</span>
        <span className='text-muted-foreground text-right text-[13px]'>{preset.kind}</span>
      </div>
      <div className='aspect-4/3 w-full'>
        <GalleryDemo expression={preset.expression} dimension={dimension} />
      </div>
      <div className='border-border text-action overflow-x-auto border-t px-4 py-3 text-[0.9375rem] whitespace-nowrap'>
        {preset.expression} = 0
      </div>
    </figure>
  );
}

export function PresetGallery() {
  const gallery = usePresetGallery();
  const reducedMotion = useReducedMotion();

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
      <h2 className='text-foreground text-2xl font-semibold tracking-tight text-balance sm:text-3xl'>
        Start from a shape that already works
      </h2>
      <p className='text-muted-foreground mt-3.5 max-w-[54ch] text-sm leading-relaxed sm:text-base'>
        Classical curves and surfaces, each with the equation that draws it. Open one in the
        workspace, or copy the equation into a sheet of your own.
      </p>

      <DimensionSwitch dimension={gallery.dimension} onSelect={gallery.selectDimension} />

      <div className='grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8'>
        {/* Demo viewport: follows the site's light/dark theme, same as the rest of the page */}
        <motion.div
          className='flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start'
          initial={reducedMotion ? false : 'hidden'}
          whileInView='visible'
          viewport={appearOnceViewport}
          variants={fadeInLeft}
        >
          <DemoPanel preset={gallery.current} dimension={gallery.dimension} panelRef={demoRef} />
        </motion.div>

        {/* Preset list: rows, no cards; a click pins one open and pauses the cycle */}
        <motion.div
          className='relative flex min-h-0 flex-col overflow-y-auto'
          style={{ height: demoHeight ?? DEFAULT_LIST_HEIGHT }}
          initial={reducedMotion ? false : 'hidden'}
          whileInView='visible'
          viewport={appearOnceViewport}
          variants={fadeInRight}
        >
          <AnimatePresence>
            {gallery.expanded && (
              <motion.div
                key={gallery.current.name}
                role='region'
                aria-label={`${gallery.current.name} details`}
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className='inset-x-0 top-0 z-10'
              >
                <GalleryBox
                  {...gallery.current}
                  copied={gallery.copied}
                  copy={gallery.copy}
                  workspaceHref={(expr) => workspaceHref(expr, gallery.dimension)}
                  onCollapse={gallery.collapse}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div
            style={gallery.expanded ? { height: gallery.listHeight } : undefined}
            className={gallery.expanded ? undefined : 'h-full'}
          >
            <VerticalGlide
              items={gallery.visiblePresets.map(({ preset, index }) => (
                <GalleryBar
                  key={preset.name}
                  preset={preset}
                  active={index === gallery.activeIndex}
                  onExpand={() => gallery.expand(index)}
                />
              ))}
              itemHeight={BAR_HEIGHT}
              gap={BAR_GAP}
              activeIndex={gallery.expanded ? 0 : gallery.activeIndex}
              className='h-full'
            />
          </div>

          <p role='status' className='sr-only'>
            {gallery.status}
          </p>
        </motion.div>
      </div>
    </Section>
  );
}
