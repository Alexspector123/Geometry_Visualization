export type ColourMode = 'default' | 'high-contrast' | 'deuteranopia';

export const PALETTE_SIZE = 9;

type Palette = readonly [string, string, string, string, string, string, string, string, string];

export const GRAPH_COLORS: Palette = [
  '#4F46E5', // indigo
  '#059669', // emerald
  '#D97706', // amber
  '#E11D48', // rose
  '#7C3AED', // violet
  '#0891B2', // cyan
  '#EA580C', // orange
  '#2563EB', // blue
  '#696969', // dim gray
];

// Bolder, more saturated than the default set — for a projector or a bright room
export const HIGH_CONTRAST_COLORS: Palette = [
  '#DC2626', // red
  '#2563EB', // blue
  '#059669', // green
  '#D97706', // amber
  '#7C3AED', // violet
  '#DB2777', // pink
  '#0891B2', // cyan
  '#65A30D', // lime
  '#000000', // black
];

// Okabe–Ito palette — stays distinguishable under deuteranopia and protanopia
export const DEUTERANOPIA_COLORS: Palette = [
  '#E69F00', // orange
  '#56B4E9', // sky blue
  '#009E73', // bluish green
  '#8A6D00', // dark yellow (stands in for Okabe–Ito #F0E442)
  '#0072B2', // blue
  '#D55E00', // vermillion
  '#CC79A7', // reddish purple
  '#000000', // black
  '#999999', // grey
];

export const COLOUR_MODE_PALETTES: Record<ColourMode, Palette> = {
  default: GRAPH_COLORS,
  'high-contrast': HIGH_CONTRAST_COLORS,
  deuteranopia: DEUTERANOPIA_COLORS,
};

export const paletteFor = (mode: ColourMode): Palette => COLOUR_MODE_PALETTES[mode];
