import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { IGeoElement } from '@/interface';
import { useCallback } from 'react';
import { ColorPicker } from './ColorPicker';

interface IExpressionSettingBoxProps {
  expression: IGeoElement;
  updateExpression: (id: string, updates: Partial<IGeoElement>) => void;
}

export const ExpressionSettingBox = (props: IExpressionSettingBoxProps) => {
  const { expression, updateExpression } = props;
  const toggleId = `visibility-${expression.id}`;

  const changeColor = useCallback(
    (newColor: string) => {
      updateExpression(expression.id, { color: newColor });
    },
    [expression.id, updateExpression],
  );

  return (
    <div className='divide-border divide-y'>
      <header className='flex items-center justify-between px-3 py-2.5'>
        <span className='text-muted-foreground/70 font-mono text-[10px] tracking-[0.16em] uppercase'>
          Object
        </span>
        <span className='text-muted-foreground font-mono text-[11px]'>{expression.label}</span>
      </header>

      <section className='p-3'>
        <div className='flex items-center justify-between gap-3'>
          <Label htmlFor={toggleId} className='text-foreground font-mono text-xs'>
            Show graph
          </Label>
          <Switch
            id={toggleId}
            checked={expression.isVisible}
            onCheckedChange={(isVisible) => updateExpression(expression.id, { isVisible })}
          />
        </div>
      </section>

      <section>
        <ColorPicker color={expression.color} onChange={changeColor} />
      </section>
    </div>
  );
};
