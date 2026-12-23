'use client';

import { IGeoElement } from '@/interface';
import { cn } from '@/lib';
import { Calculator, PanelLeftClose, PanelLeftOpen, Radius } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ExpressionBox } from './ExpressionBox';
import { Toolbar } from './Toolbar';

interface ITab {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TABS: ITab[] = [
  { id: 'expressionInput', label: 'Expression', icon: Calculator },
  { id: 'tools', label: 'Tools', icon: Radius },
];

interface ISidebarProps {
  expressions: IGeoElement[];
  onExpressionsChange: (expressions: IGeoElement[]) => void;
  updateExpression: (id: string, updates: Partial<IGeoElement>) => void;
  readOnly?: boolean;
}

export default function ToolSection(props: ISidebarProps) {
  const { expressions, onExpressionsChange, updateExpression, readOnly } = props;
  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const [collapsed, setCollapsed] = useState(false);
  const [width, setWidth] = useState(320);
  const dragRef = useRef<{ startX: number; startWidth: number } | null>(null);

  const active = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  const handleResizeMove = useCallback((event: MouseEvent) => {
    const drag = dragRef.current;
    if (!drag) return;

    const next = drag.startWidth + (event.clientX - drag.startX);
    if (next < 180) {
      dragRef.current = null;
      setCollapsed(true);
      return;
    }
    setWidth(Math.min(520, Math.max(240, next)));
  }, []);

  const handleResizeEnd = useCallback(() => {
    dragRef.current = null;
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleResizeMove);
    window.addEventListener('mouseup', handleResizeEnd);
    return () => {
      window.removeEventListener('mousemove', handleResizeMove);
      window.removeEventListener('mouseup', handleResizeEnd);
    };
  }, [handleResizeMove, handleResizeEnd]);

  const startResize = (event: React.MouseEvent) => {
    event.preventDefault();
    dragRef.current = { startX: event.clientX, startWidth: width };
  };

  if (collapsed) {
    return (
      <aside className='border-border bg-background flex h-full flex-col items-center gap-2 border-r p-2'>
        <button
          type='button'
          onClick={() => setCollapsed(false)}
          aria-label='Expand panel'
          className='border-border text-muted-foreground hover:text-foreground hover:border-foreground/25 flex size-8 cursor-pointer items-center justify-center rounded border transition-colors'
        >
          <PanelLeftOpen className='size-4' />
        </button>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type='button'
            onClick={() => {
              setActiveTab(tab.id);
              setCollapsed(false);
            }}
            aria-label={tab.label}
            className={cn(
              'flex size-8 cursor-pointer items-center justify-center rounded border transition-colors',
              tab.id === activeTab
                ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300'
                : 'border-border text-muted-foreground hover:text-foreground',
            )}
          >
            <tab.icon className='size-4' />
          </button>
        ))}
      </aside>
    );
  }

  return (
    <aside
      className='border-border bg-background relative flex h-full shrink-0 flex-col border-r'
      style={{ width }}
    >
      {/* Panel header */}
      <header className='border-border flex items-center justify-between gap-2 border-b px-3 py-2'>
        <span className='text-foreground truncate text-sm font-semibold tracking-tight'>
          {active.label}
        </span>
        <div className='flex shrink-0 items-center gap-2'>
          <button
            type='button'
            onClick={() => setCollapsed(true)}
            aria-label='Collapse panel'
            className='text-muted-foreground hover:text-foreground hover:bg-muted flex size-7 cursor-pointer items-center justify-center rounded transition-colors'
          >
            <PanelLeftClose className='size-4' />
          </button>
        </div>
      </header>

      {/* Mode selector */}
      <nav
        aria-label='Authoring mode'
        className='border-border flex items-center gap-1 border-b p-2'
      >
        {TABS.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type='button'
              onClick={() => setActiveTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex flex-1 cursor-pointer items-center justify-center gap-2 rounded border py-1.5 font-mono text-xs transition-colors',
                isActive
                  ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                  : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted/40',
              )}
            >
              <tab.icon className='size-3.5' />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Active panel */}
      <div className='min-h-0 flex-1 overflow-hidden'>
        {activeTab === 'expressionInput' ? (
          <ExpressionBox
            expressions={expressions}
            onChange={onExpressionsChange}
            onUpdateExpression={updateExpression}
            readOnly={readOnly}
          />
        ) : (
          <Toolbar />
        )}
      </div>

      <div
        role='separator'
        aria-orientation='vertical'
        aria-label='Resize panel'
        onMouseDown={startResize}
        className='absolute top-0 right-0 z-10 h-full w-1.5 translate-x-1/2 cursor-ew-resize hover:bg-indigo-500/40'
      />
    </aside>
  );
}
