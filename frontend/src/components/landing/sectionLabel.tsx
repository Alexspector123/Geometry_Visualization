import type { ReactNode } from 'react';

export function SectionLabel({ index, children }: { index?: string; children: ReactNode }) {
  return (
    <p className='font-mono text-[11px] tracking-[0.18em] text-indigo-600 uppercase dark:text-indigo-400/90'>
      {index && <span className='text-muted-foreground/70'>{index} / </span>}
      {children}
    </p>
  );
}
