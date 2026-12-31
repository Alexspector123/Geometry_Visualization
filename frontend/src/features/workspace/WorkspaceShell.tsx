'use client';

import { IGridStatus, IViewportData } from '@/components/common';
import { FormulaNotes } from '@/components/common/note/FormulaNotes';
import { Settingbar } from '@/components/common/Settingbar';
import { SettingPanel } from '@/components/ui/canvas/setting-panel';
import type { ColourMode } from '@/constants/Color';
import { CanvasControl } from '@/features/canvas-page/CanvasControl';
import { GraphCanvas } from '@/features/canvas-page/GraphCanvas';
import { Toolbar } from '@/features/plotting-tool/Toolbar';
import { SaveStatus } from '@/hooks/useWorkspacePersistence';
import { IGeoElement } from '@/interface';
import { useCanvasStore, useGeoStore } from '@/stores';
import { useToolStore } from '@/stores/toolStore';
import { formatDefinition } from '@/util/labelHandler';
import type { ReactNode, RefObject } from 'react';
import { useCallback, useEffect, useState } from 'react';
import { ExpressionSection } from '../plotting/';

interface WorkspaceShellProps {
  is3D: boolean;
  viewport: RefObject<IViewportData & { hiddenTools?: string[] }>;
  readOnly?: boolean;
  saveStatus?: SaveStatus;
  isAnonymous?: boolean;
  rightSlot?: ReactNode;
  banner?: ReactNode;

  onHiddenToolsChange?: (hidden: string[]) => void;
}

export function WorkspaceShell({
  is3D,
  viewport,
  readOnly,
  saveStatus,
  isAnonymous,
  rightSlot,
  banner,
  onHiddenToolsChange,
}: WorkspaceShellProps) {
  const { elements, updateElement } = useGeoStore();
  const [expressions, setExpressions] = useState<IGeoElement[]>([]);
  const [hiddenTools, setHiddenTools] = useState<Set<string>>(
    () => new Set(viewport.current.hiddenTools ?? []),
  );
  const toolHint = useToolStore((state) => state.toolHint);

  const toggleHiddenTool = useCallback(
    (id: string) => {
      setHiddenTools((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        const list = Array.from(next);
        viewport.current.hiddenTools = list;
        onHiddenToolsChange?.(list);
        return next;
      });
    },
    [viewport, onHiddenToolsChange],
  );

  const updateExpression = useCallback(
    (id: string, updates: Partial<IGeoElement>) => {
      setExpressions((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)));
      updateElement(id, updates);
    },
    [updateElement],
  );

  // Canvas configuration
  const [showGrid, setShowGrid] = useState(true);
  const [showAxes, setShowAxes] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const thickLines = useCanvasStore((state) => state.thickLines);
  const setThickLines = useCanvasStore((state) => state.setThickLines);
  const colourMode = useCanvasStore((state) => state.colourMode);
  const setColourMode = useCanvasStore((state) => state.setColourMode);
  const recolorForMode = useGeoStore((state) => state.recolorForMode);

  const changeColourMode = useCallback(
    (mode: ColourMode) => {
      setColourMode(mode);
      recolorForMode(mode);
    },
    [setColourMode, recolorForMode],
  );

  // Adjust colour directly to DOM
  useEffect(() => {
    const root = document.documentElement;
    if (colourMode === 'default') delete root.dataset.colourMode;
    else root.dataset.colourMode = colourMode;

    return () => {
      delete root.dataset.colourMode;
    };
  }, [colourMode]);

  const gridStatus: IGridStatus = { showGrid, showAxes, thickLines };

  useEffect(() => {
    const syncedExpressions = Array.from(elements.values()).map((el) => ({
      ...el,
      definition: formatDefinition(el.label, el.definition, el.isImplicit),
    }));
    const isChanged = JSON.stringify(syncedExpressions) !== JSON.stringify(expressions);
    if (isChanged) setExpressions(syncedExpressions);
  }, [elements]);

  return (
    <div className='bg-background flex h-screen flex-col overflow-hidden'>
      <Settingbar
        saveStatus={saveStatus}
        isAnonymous={isAnonymous}
        readOnly={readOnly}
        rightSlot={rightSlot}
      />
      {banner}
      <Toolbar hiddenTools={hiddenTools} onToggleHidden={toggleHiddenTool} readOnly={readOnly} />
      <main className='flex min-h-0 flex-1 overflow-hidden'>
        <ExpressionSection
          expressions={expressions}
          onExpressionsChange={setExpressions}
          updateExpression={updateExpression}
          readOnly={readOnly}
        />
        <div className='relative flex min-h-0 flex-1 flex-col overflow-hidden'>
          <div className='relative min-h-0 flex-1 overflow-hidden'>
            <GraphCanvas
              expressions={expressions}
              viewport={viewport}
              gridStatus={gridStatus}
              updateExpression={updateExpression}
            />
            <CanvasControl setSettingsOpen={setSettingsOpen} viewport={viewport} />
            <FormulaNotes />
            <SettingPanel
              open={settingsOpen}
              viewport={viewport}
              onClose={() => setSettingsOpen(false)}
              showGrid={showGrid}
              onShowGridChange={setShowGrid}
              showAxes={showAxes}
              onShowAxesChange={setShowAxes}
              thickLines={thickLines}
              onThickLinesChange={setThickLines}
              colourMode={colourMode}
              onColourModeChange={changeColourMode}
              mode={is3D}
            />
          </div>

          {toolHint && (
            <p
              role='status'
              className='bg-surface text-foreground border-t-border border-l-action flex shrink-0 items-start gap-2 border-t border-l-2 px-3 py-2.5 text-sm min-[821px]:hidden'
            >
              <span className='min-w-0 flex-1'>{toolHint}</span>
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
