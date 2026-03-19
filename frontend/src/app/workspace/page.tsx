'use client';

import { GraphCanvas } from '@/components/canvas/GraphCanvas';
import { Settingbar } from '@/components/common/Settingbar';
import ToolSection from '@/features/plotting-tool/tool-section';
import { Expression } from '@/interface/Expression';
import { useGeoStore } from '@/stores';
import { useCallback, useEffect, useState } from 'react';

export default function WorkspacePage() {
  const { elements } = useGeoStore();
  const [expressions, setExpressions] = useState<Expression[]>([]);

  const handleExpressionsChange = useCallback((newExpressions: Expression[]) => {
    setExpressions(newExpressions);
  }, []);

  useEffect(() => {
    const currentExpressionIds = new Set(expressions.map((e) => e.id));

    const newElementsFromStore = Array.from(elements.values()).filter(
      (el) => !currentExpressionIds.has(el.id),
    );

    if (newElementsFromStore.length > 0) {
      const syncedExpressions = [
        ...expressions,
        ...newElementsFromStore.map((el) => ({
          id: el.id,
          name: el.label || '',
          text: el.definition,
          color: el.color,
          visible: el.isVisible,
          type: 'function' as const,
        })),
      ];
      setExpressions(syncedExpressions);
    }
  }, [elements]);

  return (
    <div className='bg-background flex h-screen flex-col'>
      <Settingbar />
      <main className='flex min-h-0 flex-1 overflow-hidden'>
        <ToolSection expressions={expressions} onExpressionsChange={handleExpressionsChange} />
        <div className='relative flex-1'>
          <GraphCanvas expressions={expressions} />
        </div>
      </main>
    </div>
  );
}
