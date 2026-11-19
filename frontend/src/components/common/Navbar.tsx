'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs';
import { Menu, Sigma, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import ThemeButton from './ThemeButton';

const navItems = [
  { name: 'Home', href: '/' },
  { name: 'Workspace', href: '/workspace' },
  { name: 'Library', href: '/library' },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className='border-border bg-background/85 sticky top-0 z-50 w-full border-b backdrop-blur-xl'>
      <div className='mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-6'>
        <div className='flex items-center gap-8'>
          <Link href='/' className='flex items-center gap-2.5'>
            <span className='border-border bg-muted/50 flex size-8 items-center justify-center rounded border'>
              <Sigma className='size-4 text-indigo-600 dark:text-indigo-400' />
            </span>
            <span className='text-foreground text-sm font-semibold tracking-tight'>Geost</span>
          </Link>

          <nav className='hidden items-center gap-1 md:flex' aria-label='Main navigation'>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? 'page' : undefined}
                className={cn(
                  'rounded px-3 py-1.5 font-mono text-xs tracking-wide transition-all duration-300 ease-out hover:-translate-y-0.5',
                  pathname === item.href
                    ? 'bg-muted/60 text-foreground'
                    : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground',
                )}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        <div className='flex items-center gap-2'>
          <ThemeButton />

          <Show when='signed-out'>
            <SignInButton>
              <Button className='hover: cursor-pointer rounded px-3 py-1.5 font-mono text-xs transition-all duration-500 ease-out hover:bg-slate-400'>
                Login
              </Button>
            </SignInButton>
            <SignUpButton>
              <Button className='hidden cursor-pointer rounded border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 font-mono text-xs text-indigo-700 transition-all duration-500 ease-out hover:bg-indigo-500/40 sm:inline-flex dark:text-indigo-300'>
                Sign up
              </Button>
            </SignUpButton>
          </Show>
          <Show when='signed-in'>
            <UserButton />
          </Show>

          <Button
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            className='border-border text-muted-foreground flex size-8 cursor-pointer items-center justify-center rounded border transition-transform duration-300 ease-out hover:scale-110 md:hidden'
            aria-expanded={open}
          >
            {open ? <X className='size-4' /> : <Menu className='size-4' />}
          </Button>
        </div>
      </div>

      {/* Mobile drawer */}
      <nav
        aria-label='Main navigation'
        className={cn('border-border bg-background border-t md:hidden', open ? 'block' : 'hidden')}
      >
        <ul className='flex flex-col px-4 py-2'>
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={pathname === item.href ? 'page' : undefined}
                className={cn(
                  'border-border/60 hover:text-foreground block border-b py-3 font-mono text-xs tracking-wide transition-all duration-300 ease-out last:border-b-0 hover:translate-x-1',
                  pathname === item.href ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
