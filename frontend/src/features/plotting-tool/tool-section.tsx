'use client';

import { Expression } from '@/interface/Expression';
import { Calculator, Radius } from 'lucide-react';
import { useState } from 'react';
import { ExpressionBox } from './ExpressionBox';
import { Toolbar } from './Toolbar';

interface Tab {
  id: string;
  label: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

interface SidebarProps {
  expressions: Expression[];
  onExpressionsChange: (expressions: Expression[]) => void;
}

export default function ToolSection({ expressions, onExpressionsChange }: SidebarProps) {
  const [activeTab, setActiveTab] = useState('expressionInput');

  const tabs: Tab[] = [
    {
      id: 'expressionInput',
      label: 'Expression',
      icon: <Calculator />,
      content: <ExpressionBox expressions={expressions} onChange={onExpressionsChange} />,
    },
    {
      id: 'basicTools',
      label: 'Basic Tools',
      icon: <Radius />,
      content: <Toolbar />,
    },
  ];

  const activeContent = tabs.find((t) => t.id === activeTab)?.content;

  return (
    <div className='bg-background flex w-87 flex-col border-r border-zinc-800 p-4'>
      <aside className='bg-background flex shrink-0 items-center gap-3'>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex min-h-14 w-14 flex-col items-center justify-center gap-1 rounded-lg py-2 transition-all duration-200 ${
              activeTab === tab.id
                ? 'scale-105 bg-white shadow-md'
                : 'bg-white/60 hover:scale-105 hover:bg-white/90'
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
              className={`text-[10px] leading-none font-medium transition-colors duration-200 ${
                activeTab === tab.id ? 'text-slate-700' : 'text-slate-400'
              }`}
            >
              {tab.label}
            </span>
          </button>
        ))}
      </aside>

      <main className='bg-background m-4 ml-0 flex-1 overflow-auto'>
        <div className='min-h-full'>{activeContent}</div>
      </main>
    </div>
  );
}
