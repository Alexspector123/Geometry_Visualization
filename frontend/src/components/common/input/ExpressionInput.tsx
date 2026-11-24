import { Button } from '@/components/ui';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { compileExpression } from '@/core/solvers/compiledCache';
import { IGeoElement } from '@/interface';
import { cn } from '@/lib';
import { useCanvasStore } from '@/stores';
import { normalizeToZeroForm, parseDefinition } from '@/util/labelHandler';
import { Ban, Settings, Trash2 } from 'lucide-react';
import { useCallback, useState } from 'react';
import { MathField } from '../math-field';
import { ExpressionSetting } from './ExpressionSetting';

export const ExpressionInput = (props: {
  expression: IGeoElement;
  index: number;
  updateExpression: (id: string, updates: Partial<IGeoElement>) => void;
  removeExpression: (id: string) => void;
}) => {
  const { expression, index, updateExpression, removeExpression } = props;
  const { is3D } = useCanvasStore();
  const [isSetting, setIsSetting] = useState(false);
  const [isError, setIsError] = useState(false);

  const handleChange = useCallback(
    (val: string) => {
      try {
        const { content } = parseDefinition(val);
        const probe = content ? normalizeToZeroForm(content) : '';
        setIsError(!!probe && !compileExpression(probe));
        updateExpression(expression.id, { definition: val });
      } catch (e: any) {
        console.error(`Error in ${index + 1}: ${e.message}`);
      }
    },
    [expression.id, index, updateExpression],
  );

  return (
    <div
      className={cn(
        'group hover:border-sidebar-border hover:bg-sidebar-accent/50 flex w-full items-center justify-between rounded-lg border border-transparent py-2 transition-colors',
        !expression.isVisible && 'opacity-50',
      )}
    >
      <div className='flex min-w-0 flex-1 items-center gap-2'>
        <Button
          onClick={() => updateExpression(expression.id, { isVisible: !expression.isVisible })}
          className='size-6 cursor-pointer rounded-full transition'
          style={{
            backgroundColor: expression.isVisible ? expression.color : 'transparent',
            border: `2px solid ${expression.color}`,
          }}
        >
          {isError && <Ban size={3.5} />}
        </Button>
        <div className='flex min-w-0 flex-1 items-center gap-1'>
          <span className='text-muted-foreground font-mono text-xs'>
            {is3D ? `${index + 1}.` : `${index + 1}.`}
          </span>
          <MathField
            value={expression.definition}
            onChange={handleChange}
            outputFormat='ascii-math'
          />
        </div>
      </div>
      <div
        className={`flex items-center gap-1 ${isSetting ? 'opacity-100' : 'opacity-0'} transition-all group-hover:opacity-100`}
      >
        <Popover open={isSetting} onOpenChange={setIsSetting}>
          <PopoverTrigger asChild>
            <Button>
              <Settings className='size-3.5' />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            side='right'
            align='start'
            className='border-border bg-background w-56 p-0 shadow-lg'
          >
            <ExpressionSetting expression={expression} updateExpression={updateExpression} />
          </PopoverContent>
        </Popover>
        <Button onClick={() => removeExpression(expression.id)}>
          <Trash2 className='size-3.5' />
        </Button>
      </div>
    </div>
  );
};
