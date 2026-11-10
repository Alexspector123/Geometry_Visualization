import { RESERVED_LABELS } from './labelHandler';

const letters = (from: string, to: string): string[] => {
  const out: string[] = [];
  for (let code = from.charCodeAt(0); code <= to.charCodeAt(0); code++) {
    const ch = String.fromCharCode(code);
    if (!RESERVED_LABELS.has(ch)) out.push(ch);
  }
  return out;
};

const POINT_SERIES = letters('A', 'Z');
const OBJECT_SERIES = [...letters('f', 'w'), ...letters('a', 'd')];

interface LabelHolder {
  id?: string;
  label?: string | null;
}

export const getNextAvailableLabel = (
  type: string,
  existingElements: Iterable<LabelHolder>,
  skipId?: string,
): string => {
  const usedLabels = new Set<string>(RESERVED_LABELS);

  for (const element of existingElements) {
    if (!element || !element.label) continue;
    if (skipId && element.id === skipId) continue;
    usedLabels.add(element.label);
  }

  const series = type === 'POINT' ? POINT_SERIES : OBJECT_SERIES;

  for (let i = 0; ; i++) {
    const tier = Math.floor(i / series.length);
    const label = series[i % series.length] + (tier === 0 ? '' : `_{${tier}}`);

    if (!usedLabels.has(label)) return label;
  }
};
