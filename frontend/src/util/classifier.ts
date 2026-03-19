export type ElementType = 'POINT' | 'LINE' | 'GRAPH' | 'CIRCLE' | 'OTHER';

export const identifyElementType = (rawInput: string): ElementType => {
  if (!rawInput || rawInput.trim() === '') return 'GRAPH';
  const clean = rawInput.replace(/\s+/g, '');

  if (/^([A-Za-z0-9]+[=])?(Point|Midpoint|Intersect)\(.*\)$/i.test(clean)) return 'POINT';

  if (/^([A-Za-z0-9]+[=])?(Line|Segment|Ray|Vector|Parallel|Perpendicular)\(.*\)$/i.test(clean))
    return 'LINE';

  if (/^([A-Za-z0-9]+[=])?Circle\(.*\)$/i.test(clean)) return 'CIRCLE';

  if (/[xy]/.test(clean) || clean.includes('=')) return 'GRAPH';

  if (clean === 'x') return 'GRAPH';

  return 'OTHER';
};
