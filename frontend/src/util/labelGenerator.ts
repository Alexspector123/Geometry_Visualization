export type ElementType = 'POINT' | 'FUNCTION' | 'LINE' | 'OTHER';

const RESERVED_VARIABLES = ['x', 'y', 'z', 'e', 'pi'];

export const getNextAvailableLabel = (
  type: ElementType,
  existingElements: { label: string }[],
): string => {
  const usedLabels = new Set(existingElements.map((el) => el.label));

  RESERVED_VARIABLES.forEach((v) => usedLabels.add(v));

  let charCode = type === 'POINT' ? 65 : 102;
  let index = 0;

  while (true) {
    let suffix = index === 0 ? '' : `_{${index}}`;
    let label = String.fromCharCode(charCode) + suffix;

    if (!usedLabels.has(label)) return label;

    charCode++;
    if (type === 'POINT' && charCode > 90) {
      charCode = 65;
      index++;
    } else if (type !== 'POINT' && charCode > 122) {
      charCode = 102;
      index++;
    }
  }
};

const formatExpressionWithLabel = (label: string, text: string, type: ElementType): string => {
  const separator = type === 'POINT' || type === 'LINE' ? '=' : ':';
  return `${label} ${separator} ${text}`;
};
