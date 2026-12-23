'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs';
import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import ThemeButton from './ThemeButton';

const navItems = [
  { name: 'Home', href: '/' },
  { name: 'Workspace', href: '/2d' },
  { name: 'Library', href: '/library' },
];

const MOBILE_NAV_ID = 'mobile-nav';

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <header className='border-border bg-background/85 sticky top-0 z-50 w-full border-b backdrop-blur-xl'>
      <div className='mx-auto flex h-20 max-w-7xl items-center justify-between px-4 lg:px-6'>
        <div className='flex items-center gap-10'>
          <Link
            href='/'
            className='focus-visible:outline-action text-foreground text-lg font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4'
          >
            Geost
          </Link>

          <nav className='hidden items-center gap-1 md:flex' aria-label='Main navigation'>
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'focus-visible:outline-action rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
                    isActive
                      ? 'bg-surface-raised text-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className='flex items-center gap-5'>
          <ThemeButton />

          <Show when='signed-out'>
            <SignInButton>
              <Button
                variant='ghost'
                size='lg'
                className='dark:hover:bg-action hover:text-action-foreground text-foreground decoration-guide hover:decoration-action hover:bg-action hidden cursor-pointer px-4 transition-colors duration-300 ease-in-out sm:inline-flex'
              >
                Login
              </Button>
            </SignInButton>
            <SignUpButton>
              <Button
                variant='ghost'
                size='lg'
                className='bg-action text-action-foreground hover:text-action cursor-pointer rounded-lg px-4 font-semibold transition-all duration-300 hover:bg-transparent hover:ring-3'
              >
                Sign up
              </Button>
            </SignUpButton>
          </Show>
          <Show when='signed-in'>
            <UserButton />
          </Show>

          <Button
            variant='outline'
            size='icon'
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            aria-controls={MOBILE_NAV_ID}
            className='rounded-lg md:hidden'
          >
            {open ? <X className='size-5' /> : <Menu className='size-5' />}
          </Button>
        </div>
      </div>

      {/* Mobile drawer */}
      <nav
        id={MOBILE_NAV_ID}
        aria-label='Main navigation'
        className={cn('border-border bg-background border-t md:hidden', open ? 'block' : 'hidden')}
      >
        <ul className='flex flex-col px-4 py-2'>
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'border-border focus-visible:outline-action block border-b py-4 text-sm font-medium transition-colors last:border-b-0 focus-visible:outline-2 focus-visible:outline-offset-2',
                    isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
