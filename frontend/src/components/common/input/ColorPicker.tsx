'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { Button, Input } from '@/components/ui';
import { notify } from '@/util';
import { Copy } from 'lucide-react';

interface ColorPickerProps {
  color: string;
  onChange: (color: string) => void;
}

export function ColorPicker({ color, onChange }: ColorPickerProps) {
  const [hue, setHue] = useState(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [internalColor, setInternalColor] = useState(color);
  const [hexValue, setHexValue] = useState(color);
  const [isDraggingHue, setIsDraggingHue] = useState(false);
  const [isDraggingColor, setIsDraggingColor] = useState(false);

  const colorPanelRef = useRef<HTMLDivElement>(null);
  const hueSliderRef = useRef<HTMLDivElement>(null);

  // Initialize picker state from the provided color
  useEffect(() => {
    if (color.startsWith('#')) {
      setHexValue(color);
      setInternalColor(color);
      const { h, s, v } = hexToHsv(color);
      setHue(h);

      if (colorPanelRef.current) {
        const width = colorPanelRef.current.clientWidth;
        const height = colorPanelRef.current.clientHeight;
        setPosition({
          x: s * width,
          y: (1 - v) * height,
        });
      }
    }
  }, [color]);

  // Convert hex to HSV
  function hexToHsv(hex: string): { h: number; s: number; v: number } {
    hex = hex.replace(/^#/, '');

    const r = Number.parseInt(hex.substring(0, 2), 16) / 255;
    const g = Number.parseInt(hex.substring(2, 4), 16) / 255;
    const b = Number.parseInt(hex.substring(4, 6), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    let h = 0;
    if (delta !== 0) {
      if (max === r) {
        h = ((g - b) / delta) % 6;
      } else if (max === g) {
        h = (b - r) / delta + 2;
      } else {
        h = (r - g) / delta + 4;
      }

      h = Math.round(h * 60);
      if (h < 0) h += 360;
    }

    const s = max === 0 ? 0 : delta / max;
    const v = max;

    return { h, s, v };
  }

  // Convert HSV to hex
  function hsvToHex(h: number, s: number, v: number): string {
    const hi = Math.floor(h / 60) % 6;
    const f = h / 60 - Math.floor(h / 60);
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);

    let r = 0;
    let g = 0;
    let b = 0;

    switch (hi) {
      case 0:
        r = v;
        g = t;
        b = p;
        break;
      case 1:
        r = q;
        g = v;
        b = p;
        break;
      case 2:
        r = p;
        g = v;
        b = t;
        break;
      case 3:
        r = p;
        g = q;
        b = v;
        break;
      case 4:
        r = t;
        g = p;
        b = v;
        break;
      case 5:
        r = v;
        g = p;
        b = q;
        break;
    }

    const toHex = (c: number) => {
      const hex = Math.round(c * 255).toString(16);
      return hex.length === 1 ? `0${hex}` : hex;
    };

    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  // Update internal color based on position and hue
  const updateInternalColor = useCallback((x: number, y: number, h: number) => {
    if (!colorPanelRef.current) return;

    const width = colorPanelRef.current.clientWidth;
    const height = colorPanelRef.current.clientHeight;

    // Clamp values
    const clampedX = Math.max(0, Math.min(x, width));
    const clampedY = Math.max(0, Math.min(y, height));

    // Calculate saturation and value
    const s = clampedX / width;
    const v = 1 - clampedY / height;

    // Update hex value
    const newHex = hsvToHex(h, s, v);
    setHexValue(newHex);
    setInternalColor(newHex);

    // Update position
    setPosition({ x: clampedX, y: clampedY });
  }, []);

  // Commit the color change to the parent component
  const commitColorChange = useCallback(() => {
    onChange(internalColor);
  }, [onChange, internalColor]);

  // Handle color panel mouse/touch events
  function handleColorPanelMouseDown(e: React.MouseEvent<HTMLDivElement>) {
    setIsDraggingColor(true);
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    updateInternalColor(x, y, hue);
  }

  // Handle hue slider mouse/touch events
  function handleHueSliderMouseDown(e: React.MouseEvent<HTMLDivElement>) {
    setIsDraggingHue(true);
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    const h = (x / width) * 360;
    setHue(h);
    updateInternalColor(position.x, position.y, h);
  }

  // Handle mouse/touch move
  useEffect(() => {
    function handleMouseMove(e: MouseEvent) {
      if (isDraggingColor && colorPanelRef.current) {
        const rect = colorPanelRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        updateInternalColor(x, y, hue);
      } else if (isDraggingHue && hueSliderRef.current) {
        const rect = hueSliderRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const width = rect.width;
        const h = Math.max(0, Math.min((x / width) * 360, 360));
        setHue(h);
        updateInternalColor(position.x, position.y, h);
      }
    }

    function handleMouseUp() {
      if (isDraggingColor || isDraggingHue) {
        commitColorChange();
      }
      setIsDraggingColor(false);
      setIsDraggingHue(false);
    }

    if (isDraggingColor || isDraggingHue) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [
    isDraggingColor,
    isDraggingHue,
    hue,
    position.x,
    position.y,
    commitColorChange,
    updateInternalColor,
  ]);

  // Handle hex input change
  function handleHexChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    setHexValue(value);

    if (/^#[0-9A-F]{6}$/i.test(value)) {
      setInternalColor(value);
    }
  }

  // Handle hex input blur (commit change)
  function handleHexBlur() {
    if (/^#[0-9A-F]{6}$/i.test(hexValue)) {
      commitColorChange();

      // Update hue and position
      const { h, s, v } = hexToHsv(hexValue);
      setHue(h);

      if (colorPanelRef.current) {
        const width = colorPanelRef.current.clientWidth;
        const height = colorPanelRef.current.clientHeight;
        setPosition({
          x: s * width,
          y: (1 - v) * height,
        });
      }
    } else {
      // Reset to the last valid color
      setHexValue(internalColor);
    }
  }

  // Handle hex input key press (commit on Enter)
  function handleHexKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      handleHexBlur();
    }
  }

  // Copy color to clipboard
  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(hexValue);
      notify.success('Copied', { description: `${hexValue} copied to clipboard` });
    } catch {
      notify.error('Clipboard blocked', { description: 'Copy the hex value manually.' });
    }
  }

  return (
    <div className='text-foreground w-full space-y-3 p-3'>
      <h2 className='text-muted-foreground/70 font-mono text-[10px] tracking-[0.16em] uppercase'>
        Colour
      </h2>
      {/* Color panel */}
      <div
        ref={colorPanelRef}
        className='border-border relative h-36 w-full cursor-crosshair touch-none rounded border'
        style={{
          backgroundColor: `hsl(${hue}, 100%, 50%)`,
          backgroundImage: `
          linear-gradient(to right, #fff, transparent),
          linear-gradient(to bottom, transparent, #000)
        `,
        }}
        onMouseDown={handleColorPanelMouseDown}
      >
        {/* Color selector */}
        <div
          className='ring-background pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2'
          style={{
            left: position.x,
            top: position.y,
            backgroundColor: internalColor,
          }}
        />
      </div>

      {/* Hue slider */}
      <div
        ref={hueSliderRef}
        className='border-border relative h-5 w-full cursor-pointer touch-none rounded border'
        style={{
          backgroundImage: `linear-gradient(to right, 
          #FF0000, #FFFF00, #00FF00, #00FFFF, #0000FF, #FF00FF, #FF0000)`,
        }}
        onMouseDown={handleHueSliderMouseDown}
      >
        {/* Hue selector */}
        <div
          className='ring-background pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2'
          style={{
            left: `${(hue / 360) * 100}%`,
            top: '50%',
            backgroundColor: `hsl(${hue}, 100%, 50%)`,
          }}
        />
      </div>

      {/* Hex input and tools */}
      <div>
        <div className='flex items-center gap-2'>
          <Input
            type='text'
            value={hexValue}
            onChange={handleHexChange}
            onBlur={handleHexBlur}
            onKeyDown={handleHexKeyDown}
            aria-label='Hex colour value'
            className='border-border text-foreground h-8 flex-1 border px-2 font-mono text-xs uppercase'
            pattern='^#[0-9A-F]{6}$'
            maxLength={7}
          ></Input>
          <Button
            variant='outline'
            size='icon'
            onClick={copyToClipboard}
            className='border-border text-muted-foreground hover:text-foreground hover:bg-muted size-8 cursor-pointer border'
          >
            <Copy className='size-3.5' />
            <span className='sr-only'>Copy color</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
function RawsColorPicker() {
  const [color, setColor] = useState('#002fff');
  return (
    <div className='mx-auto flex items-center gap-2'>
      <ColorPicker color={color} onChange={(color) => setColor(color)} />
    </div>
  );
}

export default RawsColorPicker;
