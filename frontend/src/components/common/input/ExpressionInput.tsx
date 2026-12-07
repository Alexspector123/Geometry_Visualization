import { Button, Input } from '@/components/ui';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { compileExpression } from '@/core/solvers/compiledCache';
import { IGeoElement } from '@/interface';
import { cn } from '@/lib';
import { useCanvasStore } from '@/stores';
import { normalizeToZeroForm, parseDefinition } from '@/util/labelHandler';
import { Ban, Settings, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ExpressionSetting } from './ExpressionSetting';

export const ExpressionInput = (props: {
  expression: IGeoElement;
  index: number;
  updateExpression: (id: string, updates: Partial<IGeoElement>) => void;
  removeExpression: (id: string) => void;
  readOnly?: boolean;
}) => {
  const { expression, index, updateExpression, removeExpression, readOnly } = props;
  const { is3D } = useCanvasStore();
  const [isSetting, setIsSetting] = useState(false);
  const [isError, setIsError] = useState(false);

  const handleChange = (val: string) => {
    try {
      const { content } = parseDefinition(val);
      const probe = content ? normalizeToZeroForm(content) : '';
      setIsError(!!probe && !compileExpression(probe));
      updateExpression(expression.id, { definition: val });
    } catch (e: any) {
      console.error(`Error in ${index + 1}: ${e.message}`);
    }
  };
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
        <div className='flex min-w-0 items-center gap-1'>
          <span className='text-muted-foreground font-mono text-xs'>
            {is3D ? `${index + 1}.` : `${index + 1}.`}
          </span>
          <Input
            type='text'
            value={expression.definition}
            onChange={(e) => handleChange(e.target.value)}
            placeholder=''
            disabled={readOnly}
            className='rounded-md border-none bg-transparent p-2 px-1 font-mono text-sm shadow-none focus:border-2 focus:border-black'
          />
        </div>
      </div>
      {!readOnly && (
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
      )}
    </div>
  );
};
