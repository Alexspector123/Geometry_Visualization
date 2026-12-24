'use client';

import { IGeoElement } from '@/interface';
import { useToolStore } from '@/stores/toolStore';
import { ExpressionBox } from './ExpressionBox';

interface ISidebarProps {
  expressions: IGeoElement[];
  onExpressionsChange: (expressions: IGeoElement[]) => void;
  updateExpression: (id: string, updates: Partial<IGeoElement>) => void;
  readOnly?: boolean;
}

export default function ToolSection(props: ISidebarProps) {
  const { expressions, onExpressionsChange, updateExpression, readOnly } = props;
  const toolHint = useToolStore((state) => state.toolHint);

  return (
    <aside
      aria-label='Equations'
      className='border-border bg-background flex h-full w-80 shrink-0 flex-col border-r max-[820px]:hidden'
    >
      <ExpressionBox
        expressions={expressions}
        onChange={onExpressionsChange}
        onUpdateExpression={updateExpression}
        readOnly={readOnly}
      />

      {toolHint && (
        <p
          role='status'
          className='bg-surface text-foreground border-t-border border-l-action flex items-start gap-2 border-t border-l-2 px-3 py-2.5 text-sm'
        >
          <span className='min-w-0 flex-1'>{toolHint}</span>
        </p>
      )}
    </aside>
  );
}
