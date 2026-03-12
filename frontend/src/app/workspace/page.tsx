'use client';

import { GraphCanvas } from '@/components/canvas/GraphCanvas';
import { ExpressionBox } from '@/components/common/InputBox';
import { Settingbar } from '@/components/common/Settingbar';
import { createDefaultExpression } from '@/core/math/Expression';
import { Expression } from '@/interface/Expression';
import { debounce } from 'lodash';
import React, { useCallback, useState } from 'react';

export default function WorkspacePage() {
  const [expressions, setExpressions] = useState<Expression[]>([
    { ...createDefaultExpression(0), text: 'sin(x)' },
    { ...createDefaultExpression(1), text: 'x^2' },
  ]);

  const handleExpressionsChange = useCallback((newExpressions: Expression[]) => {
    setExpressions(newExpressions);
  }, []);

  const [inputVal, setInputVal] = useState('');
  const [inputExpression, setInputExpression] = useState('');

  const handleDraw = async (nextValue: string) => {
    if (!nextValue.trim()) {
      setInputExpression('');
      return;
    }
    try {
      setInputExpression(nextValue);
    } catch (error) {
      console.error('Error drawing', error);
    }
  };

  const debounceDropDown = useCallback(
    debounce((nextValue) => handleDraw(nextValue), 500),
    [],
  );

  const handleInputOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setInputVal(value);
    debounceDropDown(value);
  };

  return (
    <div className='bg-background flex h-screen flex-col'>
      <Settingbar />
      <main className='flex min-h-0 flex-1 overflow-hidden'>
        <ExpressionBox
          expressions={expressions}
          onChange={handleExpressionsChange}
          inputVal={inputVal}
          handleInputOnChange={handleInputOnChange}
        />
        <div className='relative flex-1'>
          <GraphCanvas expressions={expressions} inputExpression={inputExpression} />
        </div>
      </main>
    </div>
  );
}
