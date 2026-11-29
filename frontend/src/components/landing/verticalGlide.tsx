'use client';

import { cn } from '@/lib/utils';
import Glide from '@glidejs/glide';
import '@glidejs/glide/dist/css/glide.core.css';
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface IVerticalGlideProps {
  items: ReactNode[];
  itemHeight: number;
  activeIndex: number;
  gap?: number;
  className?: string;
}

export function VerticalGlide({
  items,
  itemHeight,
  activeIndex,
  gap = 8,
  className,
}: IVerticalGlideProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const glideRootRef = useRef<HTMLDivElement>(null);
  const glideRef = useRef<Glide | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const naturalHeight = items.length * itemHeight + Math.max(0, items.length - 1) * gap;
  const fits = !size || naturalHeight <= size.height;

  useEffect(() => {
    if (fits || !size || !glideRootRef.current) return;

    const perView = Math.max(1, Math.floor((size.height + gap) / (itemHeight + gap)));
    const instance = new Glide(glideRootRef.current, {
      type: 'carousel',
      direction: 'ltr',
      perView,
      focusAt: 0,
      gap,
      startAt: activeIndex,
      animationDuration: 520,
      autoplay: false,
      hoverpause: false,
      keyboard: false,
      swipeThreshold: false,
      dragThreshold: false,
    });
    instance.mount();
    glideRef.current = instance;

    return () => {
      instance.destroy();
      glideRef.current = null;
    };
  }, [fits, size?.width, size?.height, items.length, itemHeight, gap]);

  useEffect(() => {
    glideRef.current?.go(`=${activeIndex}`);
  }, [activeIndex]);

  if (fits) {
    return (
      <div ref={viewportRef} className={cn('flex flex-col', className)} style={{ gap }}>
        {items.map((item, index) => (
          <div key={index} style={{ height: itemHeight }}>
            {item}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div ref={viewportRef} className={cn('relative overflow-hidden', className)}>
      {size && (
        <div
          className='absolute top-1/2 left-1/2'
          style={{
            width: size.height,
            height: size.width,
            transform: 'translate(-50%, -50%) rotate(90deg)',
          }}
        >
          <div ref={glideRootRef} className='glide h-full'>
            <div className='glide__track h-full' data-glide-el='track'>
              <ul className='glide__slides h-full'>
                {items.map((item, index) => (
                  <li key={index} className='glide__slide relative'>
                    <div
                      className='absolute top-1/2 left-1/2'
                      style={{
                        width: size.width,
                        height: itemHeight,
                        transform: 'translate(-50%, -50%) rotate(-90deg)',
                      }}
                    >
                      {item}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
