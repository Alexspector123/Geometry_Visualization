import { Button } from '@/components/ui';
import { Tooltip } from '@/components/ui/tooltip';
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
      <div key={id} className='flex flex-col items-center gap-1.5'>
        <Button
          onClick={() => setActiveTool(id)}
          className={cn(
            'flex size-10 items-center justify-center rounded-lg transition-all',
            isActive
              ? 'scale-105 bg-blue-500 text-white shadow-md'
              : 'text-muted-foreground hover:bg-slate-100 hover:text-black',
          )}
          aria-label={label}
        >
          <Icon className='size-6' />
        </Button>

        <span
          className={cn(
            'text-[10px] font-semibold tracking-wider uppercase transition-colors',
            isActive ? 'text-blue-600' : 'text-slate-400',
          )}
        >
          {label}
        </span>
      </div>
    </Tooltip>
  );
}
