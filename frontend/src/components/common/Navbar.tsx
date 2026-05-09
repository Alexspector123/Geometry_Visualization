'use client';

import { cn } from '@/lib/utils';
import { Show, SignInButton, SignUpButton, useAuth, UserButton, useUser } from '@clerk/nextjs';
import { Activity } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '../ui';
import ThemeButton from './ThemeButton';

const navItems = [
  { name: 'Home', href: '/' },
  { name: 'Workspace', href: '/workspace' },
  { name: 'Library', href: '/library' },
];

export function Navbar() {
  const pathname = usePathname();
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const { getToken } = useAuth();

  useEffect(() => {
    const syncUser = async () => {
      try {
        const token = await getToken();

        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/me`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          console.log('✅ Sync user to DB successfully!');
        } else {
          console.error('❌ Sync user failed with status:', response.status);
        }
      } catch (err) {
        console.error('❌ Error during syncUser:', err);
      }
    };

    if (isSignedIn && user) {
      syncUser();
    }
  }, [isSignedIn, user, getToken]);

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
            {navItems.map((item, index) => (
              <Link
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
              </Link>
            ))}
          </nav>
        </div>
        <div className='flex items-center gap-2'>
          <ThemeButton />
          <Show when='signed-out'>
            <SignInButton>
              <Button variant='ghost' size='sm' className='text-muted-foreground cursor-pointer'>
                Login
              </Button>
            </SignInButton>
            <SignUpButton>
              <Button size='sm' className='cursor-pointer p-4'>
                Sign up
              </Button>
            </SignUpButton>
          </Show>
          <Show when='signed-in'>
            <UserButton />
          </Show>
        </div>
      </div>
    </header>
  );
}
