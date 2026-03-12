'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { Button } from '../ui/button';

export default function ThemeButton() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleChangeTheme = () => {
    setTheme(resolvedTheme === 'light' ? 'dark' : 'light');
  };

  return (
    <Button
      className='cursor-pointer border-hidden bg-transparent p-2 transition hover:bg-gray-200'
      onClick={handleChangeTheme}
      variant='outline'
      size='icon'
    >
      {resolvedTheme === 'light' ? <Moon className='text-black' /> : <Sun className='text-white' />}
    </Button>
  );
}
