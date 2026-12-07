import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib';
import { GeometryTool, useToolStore } from '@/stores/toolStore';

export function ToolButton({
  id,
  icon: Icon,
  label,
}: {
  id: GeometryTool;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  const activeTool = useToolStore((state) => state.activeTool);
  const setActiveTool = useToolStore((state) => state.setActiveTool);
  const isActive = activeTool === id;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type='button'
          onClick={() => setActiveTool(id)}
          aria-label={label}
          aria-pressed={isActive}
          className={cn(
            'flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-1 rounded border transition-colors',
            isActive
              ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
              : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted/40 hover:border-foreground/25',
          )}
        >
          <Icon className='size-4' />
          <span className='w-full truncate px-1 text-center font-mono text-[9px] leading-none'>
            {label}
          </span>
        </button>
      </TooltipTrigger>
      <TooltipContent side='right' className='font-mono text-xs'>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
