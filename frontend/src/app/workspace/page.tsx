'use client';

import { IGridStatus, IViewportData } from '@/components/common';
import { Settingbar } from '@/components/common/Settingbar';
import { SettingPanel } from '@/components/ui/canvas/setting-panel';
import { CanvasControl } from '@/features/canvas-page/CanvasControl';
import { GraphCanvas } from '@/features/canvas-page/GraphCanvas';
import ToolSection from '@/features/plotting-tool/tool-section';
import { IGeoElement } from '@/interface';
import { useCanvasStore, useGeoStore } from '@/stores';
import { formatDefinition } from '@/util/labelHandler';
import { useCallback, useEffect, useRef, useState } from 'react';

export default function WorkspacePage() {
  const { elements } = useGeoStore();
  const { is3D } = useCanvasStore();
  const [expressions, setExpressions] = useState<IGeoElement[]>([]);

  const [showGrid, setShowGrid] = useState(true);
  const [showAxes, setShowAxes] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const gridStatus: IGridStatus = { showGrid, showAxes };

  // Initial viewport
  const viewport = useRef<IViewportData>({
    minX: -10,
    maxX: 10,
    minY: -10,
    maxY: 10,
    minZ: -10,
    width: 20,
    height: 20,
    zoom: 40,
    initialSize: 20,
    step: 1,
  });

  const handleExpressionsChange = useCallback((newExpressions: IGeoElement[]) => {
    setExpressions(newExpressions);
  }, []);

  useEffect(() => {
    const syncedExpressions = Array.from(elements.values()).map((el) => {
      return {
        ...el,
        definition: formatDefinition(el.label, el.definition, el.isImplicit),
      };
    });
    // Using JSON to check property
    const isChanged = JSON.stringify(syncedExpressions) !== JSON.stringify(expressions);
    if (isChanged) {
      setExpressions(syncedExpressions);
    }
  }, [elements]);

  return (
    <div className='bg-background flex h-screen flex-col'>
      <Settingbar />
      <main className='flex min-h-0 flex-1 overflow-hidden'>
        <ToolSection expressions={expressions} onExpressionsChange={handleExpressionsChange} />
        <div className='relative flex-1 overflow-hidden'>
          <GraphCanvas expressions={expressions} viewport={viewport} gridStatus={gridStatus} />
          <CanvasControl setSettingsOpen={setSettingsOpen} viewport={viewport} />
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
