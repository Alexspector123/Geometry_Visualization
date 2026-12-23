'use client';

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = 'system' } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps['theme']}
      className='toaster group'
      icons={{
        success: <CircleCheckIcon className='size-4' />,
        info: <InfoIcon className='size-4' />,
        warning: <TriangleAlertIcon className='size-4' />,
        error: <OctagonXIcon className='size-4' />,
        loading: <Loader2Icon className='size-4 animate-spin' />,
      }}
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          '--border-radius': 'var(--radius)',
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            'group !w-auto !min-w-[18rem] !max-w-[22rem] !gap-2.5 !rounded !border-border ' +
            '!bg-popover/95 !p-3 !shadow-none backdrop-blur-sm',
          title: '!font-mono !text-xs !font-medium !tracking-tight',
          description: '!text-muted-foreground !text-[11px] !leading-relaxed',
          icon: '!m-0 !mt-0.5 !self-start',
          success: '[&_[data-icon]]:text-indigo-600 dark:[&_[data-icon]]:text-indigo-300',
          info: '[&_[data-icon]]:text-cyan-600 dark:[&_[data-icon]]:text-cyan-400',
          warning: '[&_[data-icon]]:text-amber-600 dark:[&_[data-icon]]:text-amber-400',
          error: '[&_[data-icon]]:text-destructive',
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
