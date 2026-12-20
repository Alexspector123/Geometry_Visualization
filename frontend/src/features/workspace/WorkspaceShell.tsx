'use client';

import { IGridStatus, IViewportData } from '@/components/common';
import { FormulaNotes } from '@/components/common/note/FormulaNotes';
import { Settingbar } from '@/components/common/Settingbar';
import { SettingPanel } from '@/components/ui/canvas/setting-panel';
import { CanvasControl } from '@/features/canvas-page/CanvasControl';
import { GraphCanvas } from '@/features/canvas-page/GraphCanvas';
import ToolSection from '@/features/plotting-tool/tool-section';
import { SaveStatus } from '@/hooks/useWorkspacePersistence';
import { IGeoElement } from '@/interface';
import { useGeoStore } from '@/stores';
import { formatDefinition } from '@/util/labelHandler';
import type { ReactNode, RefObject } from 'react';
import { useCallback, useEffect, useState } from 'react';

interface WorkspaceShellProps {
  is3D: boolean;
  viewport: RefObject<IViewportData>;
  readOnly?: boolean;
  saveStatus?: SaveStatus;
  isAnonymous?: boolean;
  rightSlot?: ReactNode;
  banner?: ReactNode;
}

export function WorkspaceShell({
  is3D,
  viewport,
  readOnly,
  saveStatus,
  isAnonymous,
  rightSlot,
  banner,
}: WorkspaceShellProps) {
  const { elements, updateElement } = useGeoStore();
  const [expressions, setExpressions] = useState<IGeoElement[]>([]);

  const updateExpression = useCallback(
    (id: string, updates: Partial<IGeoElement>) => {
      setExpressions((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)));
      updateElement(id, updates);
    },
    [updateElement],
  );

  const [showGrid, setShowGrid] = useState(true);
  const [showAxes, setShowAxes] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const gridStatus: IGridStatus = { showGrid, showAxes };

  useEffect(() => {
    const syncedExpressions = Array.from(elements.values()).map((el) => ({
      ...el,
      definition: formatDefinition(el.label, el.definition, el.isImplicit),
    }));
    const isChanged = JSON.stringify(syncedExpressions) !== JSON.stringify(expressions);
    if (isChanged) setExpressions(syncedExpressions);
  }, [elements]);

  return (
    <div className='bg-background flex h-screen flex-col'>
      <Settingbar
        saveStatus={saveStatus}
        isAnonymous={isAnonymous}
        readOnly={readOnly}
        rightSlot={rightSlot}
      />
      {banner}
      <main className='flex min-h-0 flex-1 overflow-hidden'>
        <ToolSection
          expressions={expressions}
          onExpressionsChange={setExpressions}
          updateExpression={updateExpression}
          readOnly={readOnly}
        />
        <div className='relative flex-1 overflow-hidden'>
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
            onClose={() => setSettingsOpen(false)}
            showGrid={showGrid}
            onShowGridChange={setShowGrid}
            showAxes={showAxes}
            onShowAxesChange={setShowAxes}
            wireframe={wireframe}
            onWireframeChange={setWireframe}
            mode={is3D}
          />
        </div>
      </main>
    </div>
  );
}
