'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export default function ThemeButton() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reserve the slot before hydration so the toolbar does not reflow on mount.
  if (!mounted) {
    return <span className='size-8' aria-hidden='true' />;
  }

  const isLight = resolvedTheme === 'light';

  return (
    <button
      type='button'
      onClick={() => setTheme(isLight ? 'dark' : 'light')}
      aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      className='border-border text-muted-foreground hover:text-foreground hover:border-foreground/25 flex size-8 cursor-pointer items-center justify-center rounded border transition-all duration-300 ease-out'
    >
      {isLight ? <Moon className='size-4' /> : <Sun className='size-4' />}
    </button>
  );
}
