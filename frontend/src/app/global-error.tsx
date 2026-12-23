'use client';

import { ThemeProvider } from '@/providers/theme.provider';
import { RotateCcw } from 'lucide-react';
import './globals.css';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang='en' suppressHydrationWarning>
      <body className='antialiased'>
        <ThemeProvider>
          <div className='bg-background flex min-h-screen items-center justify-center px-4 py-20'>
            <div className='w-full max-w-xl'>
              <p className='font-mono text-[11px] tracking-[0.18em] text-indigo-600 uppercase dark:text-indigo-400/90'>
                <span className='text-muted-foreground/70'>500 / </span>
                App crashed
              </p>

              <h1 className='text-foreground mt-4 text-2xl font-semibold tracking-tight sm:text-3xl'>
                Something went badly wrong
              </h1>

              <p className='text-muted-foreground mt-4 text-sm leading-relaxed'>
                The app itself failed to load, not just this page. Try again, or reload from
                scratch.
              </p>

              {(error.digest || error.message) && (
                <pre className='border-border bg-muted/40 text-muted-foreground mt-6 overflow-x-auto rounded border px-3 py-2 font-mono text-[11px] leading-relaxed'>
                  {error.digest ? `digest ${error.digest}` : error.message}
                </pre>
              )}

              <div className='mt-8 flex flex-wrap items-center gap-3'>
                <button
                  type='button'
                  onClick={reset}
                  className='group inline-flex h-11 items-center gap-2 rounded border border-indigo-500/50 bg-indigo-500/15 px-6 font-mono text-sm text-indigo-700 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-indigo-500/25 dark:text-indigo-200'
                >
                  <RotateCcw className='size-4' />
                  Try again
                </button>
                <a
                  href='/'
                  className='border-border bg-background text-foreground/90 hover:border-foreground/25 hover:text-foreground inline-flex h-11 items-center gap-2 rounded border px-6 font-mono text-sm transition-all duration-300 ease-out hover:-translate-y-0.5'
                >
                  Back to home
                </a>
              </div>
            </div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
