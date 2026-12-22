import type { Dimension } from '@/interface';
import { useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { IPreset, presets2D, presets3D } from './gallery-presets';

const AUTO_CYCLE_MS = 3000;
export const BAR_HEIGHT = 72;
export const BAR_GAP = 10;

function listHeight(count: number) {
  return count * BAR_HEIGHT + Math.max(0, count - 1) * BAR_GAP;
}

export function usePresetGallery() {
  const [dimension, setDimension] = useState<Dimension>('3D');
  const [activeIndex, setActiveIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();

  const presets = dimension === '3D' ? presets3D : presets2D;
  const current = presets[activeIndex];

  const selectDimension = (next: Dimension) => {
    if (next === dimension) return;
    setDimension(next);
    setActiveIndex(0);
    setExpanded(false);
    setPinned(false);
  };

  // Clicking a row pins it: the auto-cycle stops advancing until the row is closed again.
  const expand = (index: number) => {
    setActiveIndex(index);
    setExpanded(true);
    setPinned(true);
  };

  const collapse = () => {
    setExpanded(false);
    setPinned(false);
  };

  const copy = async (preset: IPreset) => {
    try {
      await navigator.clipboard.writeText(preset.expression);
      setCopied(preset.name);
      setStatus(`${preset.name} equation copied`);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
      setStatus('Could not copy — select the equation instead.');
    }
  };

  // Auto-cycle through the list, paused by reduced motion or once a row is pinned.
  useEffect(() => {
    if (reducedMotion || pinned) return;
    const id = window.setInterval(() => {
      setActiveIndex((i) => (i + 1) % presets.length);
      setExpanded(true);
    }, AUTO_CYCLE_MS);
    return () => window.clearInterval(id);
  }, [dimension, pinned, presets.length, reducedMotion]);

  // Escape closes whichever row is open.
  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') collapse();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expanded]);

  // The active row's bar is pulled out of the list while its card is open — the card already
  // shows it, so the list only needs to close up around the rows still worth scanning.
  const visiblePresets = presets
    .map((preset, index) => ({ preset, index }))
    .filter(({ index }) => !(expanded && index === activeIndex));

  return {
    dimension,
    selectDimension,
    presets,
    current,
    activeIndex,
    expanded,
    expand,
    collapse,
    copied,
    copy,
    status,
    visiblePresets,
    listHeight: listHeight(visiblePresets.length),
  };
}
