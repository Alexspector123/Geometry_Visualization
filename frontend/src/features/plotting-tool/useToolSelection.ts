'use client';

import { useToolStore } from '@/stores/toolStore';
import { useCallback, useEffect } from 'react';
import { SHORTCUT_TO_TOOL } from './toolCatalog';
import { TOOL_REGISTRY, getToolHint, isToolType, type ToolType } from './tools/ToolManager';

const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT', 'MATH-FIELD']);

// True while the user is typing, so a shortcut must not steal the key
const isTypingTarget = (target: EventTarget | null) => {
  const element = target as HTMLElement | null;
  if (!element) return false;
  if (EDITABLE_TAGS.has(element.tagName)) return true;
  return element.isContentEditable;
};

// Switching tools. Resets the state of the tool being left while switching
// a half-finished line would otherwise keep its first point and join it to the next click
export const useToolSelection = () => {
  return useCallback((tool: ToolType) => {
    const { activeTool, setActiveTool, setToolHint } = useToolStore.getState();

    if (activeTool !== tool && isToolType(activeTool)) {
      TOOL_REGISTRY[activeTool].onDeactivate();
    }

    setActiveTool(tool);
    setToolHint(getToolHint(tool));
  }, []);
};

// Keydown listener for the whole panel, instead of one per button
// Plain keys only, and never while a text or math field has focus
export const useToolShortcuts = (enabled = true) => {
  const selectTool = useToolSelection();

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isTypingTarget(event.target) || isTypingTarget(document.activeElement)) return;

      const tool = SHORTCUT_TO_TOOL[event.key.toLowerCase()];
      if (!tool) return;

      event.preventDefault();
      selectTool(tool);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, selectTool]);
};
