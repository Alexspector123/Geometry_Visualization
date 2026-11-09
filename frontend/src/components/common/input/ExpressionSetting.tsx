import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { IGeoElement } from '@/interface';
import { useCallback } from 'react';
import { ColorPicker } from './ColorPicker';

interface IExpressionSettingProps {
  expression: IGeoElement;
  updateExpression: (id: string, updates: Partial<IGeoElement>) => void;
}

export const ExpressionSetting = (props: IExpressionSettingProps) => {
  const { expression, updateExpression } = props;

  const changeColor = useCallback(
    (newColor: string) => {
      updateExpression(expression.id, { color: newColor });
    },
    [expression.id, updateExpression],
  );
  if (!open) return null;

  return (
    <div className='z-10 w-56 rounded-xl'>
      <div className='border-border flex flex-col gap-3 border-b p-3'>
        <div className='flex items-center justify-between'>
          <Label htmlFor='grid-toggle' className='text-foreground text-xs'>
            Show Graph
          </Label>
          <Switch id='grid-toggle' />
        </div>
      </div>
      <ColorPicker color={expression.color} onChange={changeColor} />
    </div>
  );
};
