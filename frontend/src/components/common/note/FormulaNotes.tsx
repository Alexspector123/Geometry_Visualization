'use client';

import { Button, ScrollArea } from '@/components/ui';
import { useCanvasStore } from '@/stores';
import { notify } from '@/util/notify';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, List, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface IFormula {
  name: string;
  expression: string;
  note: string;
}

const FORMULAS_2D: IFormula[] = [
  { name: 'Circle', expression: 'x^2 + y^2 - 4', note: 'radius 2, centered at origin' },
  { name: 'Square', expression: 'x^8 + y^8 - 16', note: 'high-power approximation' },
  { name: 'Ellipse', expression: 'x^2 / 4 + y^2 - 1', note: 'circle stretched on x' },
  { name: 'Parabola', expression: 'y - x^2', note: 'opens upward' },
  { name: 'Sine wave', expression: 'y - sin(x)', note: 'periodic, unbounded' },
];

const FORMULAS_3D: IFormula[] = [
  { name: 'Sphere', expression: 'x^2 + y^2 + z^2 - 4', note: 'radius 2, centered at origin' },
  { name: 'Cylinder', expression: 'x^2 + y^2 - 1', note: 'infinite along z' },
  { name: 'Cone (funnel)', expression: 'x^2 + y^2 - z^2', note: 'opens both up and down' },
  { name: 'Paraboloid', expression: 'x^2 + y^2 - z', note: 'bowl, opens upward' },
  { name: 'Cube', expression: 'x^8 + y^8 + z^8 - 1', note: 'high-power approximation' },
  {
    name: 'Torus',
    expression: '(x^2 + y^2 + z^2 + 8)^2 - 36 * (x^2 + y^2)',
    note: 'donut, R=3 r=1',
  },
];

const COPIED_RESET_MS = 1500;
const PANEL_TRANSITION = { duration: 0.18, ease: 'easeOut' } as const;

export function FormulaNotes() {
  const [open, setOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const is3D = useCanvasStore((state) => state.is3D);

  const formulas = is3D ? FORMULAS_3D : FORMULAS_2D;

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    [],
  );

  const handleCopy = async (formula: IFormula) => {
    try {
      await navigator.clipboard.writeText(formula.expression);
    } catch {
      notify.error('Could not copy to clipboard');
      return;
    }

    if (resetTimer.current) clearTimeout(resetTimer.current);
    setCopiedId(formula.name);
    resetTimer.current = setTimeout(() => setCopiedId(null), COPIED_RESET_MS);
  };

  return (
    <AnimatePresence initial={false} mode='wait'>
      {!open ? (
        <motion.div
          key='launcher'
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={PANEL_TRANSITION}
          className='absolute bottom-3 left-3 z-20'
        >
          <Button
            variant='outline'
            onClick={() => setOpen(true)}
            aria-label='Open sample formulas'
            className='bg-background/85 gap-2 px-3 py-2 font-mono text-xs backdrop-blur-md hover:cursor-pointer'
          >
            <List className='size-4' />
            Formulas
          </Button>
        </motion.div>
      ) : (
        <motion.aside
          key='panel'
          aria-label='Sample formulas'
          initial={{ opacity: 0, scale: 0.95, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 8 }}
          transition={PANEL_TRANSITION}
          className='border-border bg-background/95 absolute bottom-3 left-3 z-20 grid max-h-96 w-72 grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-lg border backdrop-blur-md'
        >
          <header className='border-border flex items-center justify-between border-b px-3 py-2.5'>
            <div className='flex items-center gap-2'>
              <List className='text-muted-foreground size-3.5' />
              <span className='text-muted-foreground/70 font-mono text-[10px] tracking-[0.16em] uppercase'>
                Sample formulas
              </span>
            </div>
            <Button
              variant='ghost'
              size='icon-xs'
              onClick={() => setOpen(false)}
              aria-label='Close sample formulas'
              className='text-muted-foreground hover:cursor-pointer'
            >
              <X className='size-3.5' />
            </Button>
          </header>

          <ScrollArea className='h-full min-h-0'>
            <ul className='divide-border flex min-w-0 flex-col divide-y'>
              {formulas.map((formula) => {
                const isCopied = copiedId === formula.name;
                return (
                  <li key={formula.name} className='flex min-w-0 items-center gap-2 px-3 py-2.5'>
                    <div className='min-w-0 flex-1'>
                      <p className='text-foreground text-xs font-semibold'>{formula.name}</p>
                      <p className='text-muted-foreground mt-0.5 truncate font-mono text-[11px]'>
                        {formula.expression}
                      </p>
                      <p className='text-muted-foreground/60 mt-0.5 text-[10px]'>{formula.note}</p>
                    </div>
                    <Button
                      variant='ghost'
                      size='icon-sm'
                      onClick={() => handleCopy(formula)}
                      aria-label={`Copy ${formula.name} formula`}
                      className='text-muted-foreground shrink-0'
                    >
                      <AnimatePresence initial={false} mode='wait'>
                        {isCopied ? (
                          <motion.span
                            key='check'
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5 }}
                            transition={{ duration: 0.15 }}
                            className='flex'
                          >
                            <Check className='size-3.5 text-green-600 dark:text-green-400' />
                          </motion.span>
                        ) : (
                          <motion.span
                            key='copy'
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5 }}
                            transition={{ duration: 0.15 }}
                            className='flex'
                          >
                            <Copy className='size-3.5' />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </Button>
                  </li>
                );
              })}
            </ul>
          </ScrollArea>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
