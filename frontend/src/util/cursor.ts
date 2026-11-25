type CursorStyle = 'default' | 'pointer' | 'move' | 'crosshair';

let current: CursorStyle | null = null;

export const setCursor = (next: CursorStyle) => {
  if (current === next) return;
  current = next;
  document.body.style.cursor = next;
};
