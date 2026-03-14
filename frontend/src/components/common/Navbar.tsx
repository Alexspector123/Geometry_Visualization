'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Activity } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ThemeButton from './ThemeButton';

const navItems = [
  { name: 'Home', href: '/' },
  { name: 'Workspace', href: '/workspace' },
  { name: 'Library', href: '/library' },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className='border-border/60 bg-background/80 sticky top-0 z-50 w-full border-b-2 backdrop-blur-xl'>
      <div className='mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-4 lg:px-6'>
        <div className='flex items-center gap-6'>
          <Link href='/' className='flex items-center gap-2'>
            <div className='bg-primary flex size-8 items-center justify-center rounded-lg'>
              <Activity className='text-primary-foreground size-4' />
            </div>
            <span className='text-foreground text-lg font-semibold tracking-tight'>Geost</span>
          </Link>
          <nav className='hidden items-center gap-1 md:flex' aria-label='Main navigation'>
            {/* Sua lai thanh Link sau */}
            {navItems.map((item, index) => (
              <a
                key={index}
                href={item.href}
                className={cn(
                  'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                  pathname === item.href
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {item.name}
              </a>
            ))}
          </nav>
        </div>
        <div className='flex items-center gap-2'>
          <ThemeButton />
          <Button variant='ghost' size='sm' className='text-muted-foreground cursor-pointer'>
            Login
          </Button>
          <Button size='sm' className='cursor-pointer p-4'>
            Sign up
          </Button>
        </div>
      </div>
    </header>
  );
}
