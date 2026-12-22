import type { Dimension } from '@/interface';
import { cn } from '@/lib';
import { Orbit, Spline, type LucideIcon } from 'lucide-react';
import { Button } from '../ui';

const DIMENSION_TABS: { id: Dimension; label: string; icon: LucideIcon }[] = [
  { id: '2D', label: '2D curves', icon: Spline },
  { id: '3D', label: '3D surfaces', icon: Orbit },
];

export function DimensionSwitch({
  dimension,
  onSelect,
}: {
  dimension: Dimension;
  onSelect: (next: Dimension) => void;
}) {
  return (
    <div
      role='group'
      aria-label='Choose 2D or 3D'
      className='bg-surface border-border-on-surface mt-7 mb-6 inline-flex gap-1 self-start rounded-full border p-1 sm:w-fit'
    >
      {DIMENSION_TABS.map((tab) => {
        const isActive = tab.id === dimension;
        return (
          <Button
            key={tab.id}
            type='button'
            variant='ghost'
            onClick={() => onSelect(tab.id)}
            aria-pressed={isActive}
            className={cn(
              'h-auto flex-1 justify-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs sm:flex-none',
              isActive
                ? 'bg-surface-raised border-border-on-surface text-foreground border'
                : 'text-muted-foreground hover:text-foreground border border-transparent hover:bg-transparent',
            )}
          >
            <tab.icon className='size-3.5' />
            {tab.label}
          </Button>
        );
      })}
    </div>
  );
}
