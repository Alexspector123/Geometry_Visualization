import { ICapability } from '@/features/landing-page/sections';
import { MonoChip } from './monoChip';

export function featureCard(capability: ICapability) {
  const { icon: Icon, title, description, metric } = capability;
  return (
    <div>
      <div className='flex items-center justify-between'>
        <span className='border-border bg-muted/50 flex size-9 items-center justify-center rounded border transition-colors group-hover:border-indigo-500/40'>
          <Icon className='text-muted-foreground size-4 transition-colors group-hover:text-indigo-600 dark:group-hover:text-indigo-400' />
        </span>
        <MonoChip>{metric}</MonoChip>
      </div>
      <h3 className='text-foreground text-sm font-semibold tracking-tight'>{title}</h3>
      <p className='text-muted-foreground text-xs leading-relaxed'>{description}</p>
    </div>
  );
}
