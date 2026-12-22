import Link from 'next/link';

const columns = [
  {
    heading: 'Product',
    links: [
      { name: 'Workspace', href: '/workspace' },
      { name: 'Library', href: '/library' },
      { name: 'Presets', href: '#presets' },
    ],
  },
  {
    heading: 'Engine',
    links: [
      { name: 'Pipeline', href: '#pipeline' },
      { name: 'Capabilities', href: '#capabilities' },
      { name: 'Authoring', href: '#authoring' },
    ],
  },
  {
    heading: 'Project',
    links: [
      { name: 'GitHub', href: 'https://github.com' },
      { name: 'About', href: '/' },
      { name: 'Contact', href: '/' },
    ],
  },
];

export function Footer() {
  return (
    <footer className='border-border bg-background border-t'>
      <div className='mx-auto max-w-7xl px-4 py-12 lg:px-6'>
        <div className='grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,0.6fr)]'>
          <div className='flex flex-col gap-3'>
            <Link
              href='/'
              className='focus-visible:outline-action text-foreground text-base font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4'
            >
              Geost
            </Link>
            <p className='text-muted-foreground max-w-xs text-xs leading-relaxed'>
              An interactive laboratory for mathematical geometry. Implicit surfaces meshed in the
              browser by a Rust/WebAssembly kernel.
            </p>
          </div>

          {columns.map((column) => (
            <nav key={column.heading} aria-label={column.heading} className='flex flex-col gap-3'>
              <p className='text-muted-foreground/70 font-mono text-[10px] tracking-[0.18em] uppercase'>
                {column.heading}
              </p>
              <ul className='flex flex-col gap-2'>
                {column.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className='text-muted-foreground hover:text-foreground focus-visible:outline-action font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2'
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className='border-border-on-surface flex flex-col items-start justify-between gap-3 border-t pt-6 sm:flex-row sm:items-center'>
          <p className='text-muted-foreground/70 font-mono text-[11px]'>
            © {new Date().getFullYear()} Geost · built for mathematics
          </p>
        </div>
      </div>
    </footer>
  );
}
