'use client';

import { Button } from '@/components/ui';
import { IGeoElement } from '@/interface';
import { Calculator, Radius } from 'lucide-react';
import { useState } from 'react';
import { ExpressionBox } from './ExpressionBox';
import { Toolbar } from './Toolbar';

interface ITab {
  id: string;
  label: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

interface ISidebarProps {
  expressions: IGeoElement[];
  onExpressionsChange: (expressions: IGeoElement[]) => void;
  readOnly?: boolean;
}

export default function ToolSection(props: ISidebarProps) {
  const { expressions, onExpressionsChange, readOnly } = props;
  const [activeTab, setActiveTab] = useState('expressionInput');

  const tabs: ITab[] = [
    {
      id: 'expressionInput',
      label: 'Expression',
      icon: <Calculator />,
      content: (
        <ExpressionBox
          expressions={expressions}
          onChange={onExpressionsChange}
          readOnly={readOnly}
        />
      ),
    },
    {
      id: 'tools',
      label: 'Tools',
      icon: <Radius />,
      content: <Toolbar />,
    },
  ];

  const activeContent = tabs.find((t) => t.id === activeTab)?.content;

  return (
    <div className='bg-background flex h-full w-92 flex-col border-r border-zinc-800 p-3'>
      <aside className='bg-background flex items-center gap-4'>
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex min-h-14 w-14 flex-col items-center justify-center gap-1 rounded-lg py-2 transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-background hover:bg-background/90 scale-105 shadow-md'
                : 'bg-background hover:cursor-pointer hover:bg-white/90'
            }`}
          >
            <span
              className={`text-lg transition-colors duration-200 ${
                activeTab === tab.id ? 'text-slate-700' : 'text-slate-400'
              }`}
            >
              {tab.icon}
            </span>

            <span
              className={`text-[9px] leading-none font-medium transition-colors duration-200 ${
                activeTab === tab.id ? 'text-slate-700' : 'text-slate-400'
              }`}
            >
              {tab.label}
            </span>
          </Button>
        ))}
      </aside>

      <main className='mt-4 min-h-0 flex-1 overflow-hidden'>
        <div className='custom-scrollbar h-full overflow-y-auto pr-2'>{activeContent}</div>
      </main>
    </div>
  );
}
