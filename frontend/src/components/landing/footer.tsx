import { Activity } from 'lucide-react';
import Link from 'next/link';

const navItems = [
  { name: 'About', href: '/' },
  { name: 'GitHub', href: '/' },
  { name: 'Contact', href: '/' },
];

export function Footer() {
  return (
    <footer className='border-border/60 bg-background border-t'>
      <div className='mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-10 sm:flex-row lg:px-6'>
        <div className='flex items-center gap-2'>
          <div className='bg-primary flex size-7 items-center justify-center rounded-md'>
            <Activity className='text-primary-foreground size-3.5' />
          </div>
          <span className='text-foreground text-sm font-semibold'>Geost</span>
        </div>
        <nav
          className='text-muted-foreground flex flex-wrap items-center justify-center gap-6 text-sm'
          aria-label='Footer navigation'
        >
          {navItems.map((item, index) => (
            <Link key={index} href={item.href} className='hover:text-foreground transition-colors'>
              {item.name}
            </Link>
          ))}
        </nav>
        <p className='text-muted-foreground text-xs'>Built with passion for mathematics.</p>
      </div>
    </footer>
  );
}
