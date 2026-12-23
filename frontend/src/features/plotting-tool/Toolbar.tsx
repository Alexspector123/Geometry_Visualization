'use client';

import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib';
import { useToolStore } from '@/stores/toolStore';
import { CheckSquare, MoreHorizontal, Square } from 'lucide-react';
import { useEffect } from 'react';
import { TOOL_GROUPS, type IToolGroup } from './toolCatalog';
import { getToolHint } from './tools/ToolManager';
import { useToolSelection, useToolShortcuts } from './useToolSelection';

interface IToolbarProps {
  hiddenTools: Set<string>;
  onToggleHidden: (id: string) => void;
  readOnly?: boolean;
}

function BarTool({ group, id }: { group: IToolGroup; id: string }) {
  const item = group.items.find((tool) => tool.id === id)!;
  const { icon: Icon, label, shortcut } = item.presentation;
  const activeTool = useToolStore((state) => state.activeTool);
  const selectTool = useToolSelection();
  const isActive = activeTool === id;

  return (
    <Button
      variant='ghost'
      onClick={() => selectTool(item.id)}
      aria-pressed={isActive}
      aria-keyshortcuts={shortcut.toUpperCase()}
      aria-label={`${label} (${shortcut.toUpperCase()})`}
      className={cn(
        'group/tool h-9 shrink-0 gap-0 rounded-md border px-2.5 text-sm font-medium',
        isActive
          ? 'border-action bg-surface-raised text-foreground'
          : 'text-muted-foreground border-transparent bg-transparent hover:bg-surface-raised hover:text-foreground',
      )}
    >
      <Icon className='size-4 shrink-0' />
      <span
        className={cn(
          'ml-0 flex max-w-0 items-center gap-1.5 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-150',
          'group-hover/tool:ml-1.5 group-hover/tool:max-w-40 group-hover/tool:opacity-100',
          'group-focus-visible/tool:ml-1.5 group-focus-visible/tool:max-w-40 group-focus-visible/tool:opacity-100',
          isActive && 'ml-1.5 max-w-40 opacity-100',
        )}
      >
        {label}
        <kbd className='text-muted-foreground/70 text-[10px] uppercase'>{shortcut}</kbd>
      </span>
    </Button>
  );
}

/** One row in the full tool list, behind the three-dots button. */
function AllToolsRow({
  group,
  id,
  hidden,
  onToggleHidden,
}: {
  group: IToolGroup;
  id: string;
  hidden: boolean;
  onToggleHidden: (id: string) => void;
}) {
  const item = group.items.find((tool) => tool.id === id)!;
  const { icon: Icon, label, shortcut } = item.presentation;
  const activeTool = useToolStore((state) => state.activeTool);
  const selectTool = useToolSelection();
  const isActive = activeTool === id;

  return (
    <li className='flex items-center gap-1 pr-1'>
      <Button
        variant='ghost'
        onClick={() => selectTool(item.id)}
        aria-pressed={isActive}
        aria-keyshortcuts={shortcut.toUpperCase()}
        className={cn(
          'min-w-0 flex-1 justify-start gap-2.5 rounded px-2.5 py-2 text-left text-sm',
          isActive ? 'bg-surface text-foreground' : 'bg-transparent text-foreground hover:bg-surface',
          hidden && 'text-muted-foreground',
        )}
      >
        <Icon
          className={cn('size-4 shrink-0', isActive ? 'text-action' : 'text-muted-foreground')}
        />
        <span className='min-w-0 flex-1 truncate'>{label}</span>
        <kbd className='text-muted-foreground/70 text-[10px] uppercase'>{shortcut}</kbd>
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        onClick={() => onToggleHidden(id)}
        aria-pressed={!hidden}
        aria-label={`${hidden ? 'Show' : 'Hide'} ${label} in the tool bar`}
        className='text-muted-foreground hover:text-foreground size-7 shrink-0 rounded border border-transparent'
      >
        {hidden ? (
          <Square className='size-4' />
        ) : (
          <CheckSquare className='text-action size-4' />
        )}
      </Button>
    </li>
  );
}

export function Toolbar({ hiddenTools, onToggleHidden, readOnly }: IToolbarProps) {
  useToolShortcuts(!readOnly);

  useEffect(() => {
    const activeTool = useToolStore.getState().activeTool;
    useToolStore.getState().setToolHint(getToolHint(activeTool));
  }, []);

  if (readOnly) return null;

  const visibleCount =
    TOOL_GROUPS.reduce((n, group) => n + group.items.length, 0) - hiddenTools.size;
  const totalCount = TOOL_GROUPS.reduce((n, group) => n + group.items.length, 0);

  return (
    <div className='border-border bg-surface flex items-center border-b'>
      <div
        role='toolbar'
        aria-label='Drawing tools'
        className='flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto px-2 py-1.5 [scrollbar-width:none]'
      >
        {TOOL_GROUPS.map((group, groupIndex) => {
          const shown = group.items.filter((item) => !hiddenTools.has(item.id));
          if (shown.length === 0) return null;
          return (
            <span key={group.category} className='flex shrink-0 items-center gap-0.5'>
              {groupIndex > 0 && (
                <span
                  role='separator'
                  aria-orientation='vertical'
                  className='bg-border-on-surface mx-1.5 h-5 w-px shrink-0'
                />
              )}
              {shown.map((item) => (
                <BarTool key={item.id} group={group} id={item.id} />
              ))}
            </span>
          );
        })}
      </div>

      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant='ghost'
            size='icon-sm'
            aria-label='All tools'
            className='text-muted-foreground hover:bg-surface-raised hover:text-foreground mx-2 shrink-0 rounded-md border border-transparent'
          >
            <MoreHorizontal className='size-4' />
          </Button>
        </PopoverTrigger>
        <PopoverContent align='end' className='w-72 p-0'>
          <div className='border-border border-b px-3 py-2.5'>
            <p className='text-foreground text-sm font-semibold'>All tools</p>
            <p className='text-muted-foreground mt-0.5 text-xs'>
              Click one to use it. The eye decides if it shows in the bar.
            </p>
          </div>
          <ul className='max-h-80 overflow-y-auto p-1.5'>
            {TOOL_GROUPS.map((group) => (
              <li key={group.category}>
                <h3 className='text-muted-foreground/70 px-2.5 pt-2 pb-1 text-[11px] font-semibold tracking-wide uppercase'>
                  {group.category}
                </h3>
                <ul className='flex flex-col gap-0.5'>
                  {group.items.map((item) => (
                    <AllToolsRow
                      key={item.id}
                      group={group}
                      id={item.id}
                      hidden={hiddenTools.has(item.id)}
                      onToggleHidden={onToggleHidden}
                    />
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <div className='border-border text-muted-foreground border-t px-3 py-2 text-xs'>
            {visibleCount} of {totalCount} tools are in the bar.
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
