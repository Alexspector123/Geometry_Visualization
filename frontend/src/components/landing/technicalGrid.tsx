import { cn } from '@/lib/utils';

export function TechnicalGrid({
  className,
  size = 48,
  fade = true,
}: {
  className?: string;
  size?: number;
  fade?: boolean;
}) {
  return (
    <div
      aria-hidden='true'
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      <div
        className='absolute inset-0'
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--border) 1px, transparent 1px),' +
            'linear-gradient(to bottom, var(--border) 1px, transparent 1px)',
          backgroundSize: `${size}px ${size}px`,
          maskImage: fade
            ? 'radial-gradient(ellipse 80% 70% at 50% 0%, black 25%, transparent 100%)'
            : undefined,
          WebkitMaskImage: fade
            ? 'radial-gradient(ellipse 80% 70% at 50% 0%, black 25%, transparent 100%)'
            : undefined,
        }}
      />
    </div>
  );
}
