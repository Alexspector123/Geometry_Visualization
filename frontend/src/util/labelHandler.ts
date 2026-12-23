import { customMath } from '@/core/math/customMath';

export const RESERVED_LABELS = new Set([
  'x',
  'y',
  'z',
  'e',
  'E',
  'i',
  'pi',
  'PI',
  'tau',
  'phi',
  'Infinity',
  'NaN',
  'null',
  'true',
  'false',
]);

const LABEL_PATTERN = /^[a-zA-Z](?:_[0-9a-zA-Z]+)?$/;

const COMPOSITE_RELATION = /^(<=|>=|==|!=)/;

const OPEN_BRACKETS = '([{';
const CLOSE_BRACKETS = ')]}';

export interface ParsedDefinition {
  label?: string;
  content: string;
  isImplicit: boolean;
}

// Longest first, so PointOn is glued back together before Point can match its prefix
const GEO_FUNCTIONS = [
  'Perpendicular',
  'Intersect',
  'Midpoint',
  'PointOn',
  'Parallel',
  'Segment',
  'Circle',
  'Vector',
  'Point',
  'Line',
  'Ray',
];

// `name` with any mix of spaces and `*` allowed between its letters, immediately before a '('
const SPACED_FUNCTIONS = GEO_FUNCTIONS.map((name) => ({
  name,
  pattern: new RegExp(`${name.split('').join('[\\s*]*')}[\\s*]*(?=\\()`, 'g'),
}));

export const normalizeFunctionNames = (text: string): string =>
  SPACED_FUNCTIONS.reduce((out, { name, pattern }) => out.replace(pattern, name), text);

export const isValidLabel = (token: string): boolean => {
  return LABEL_PATTERN.test(token) && !RESERVED_LABELS.has(token);
};

const findSeparator = (text: string): number => {
  let depth = 0;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (OPEN_BRACKETS.includes(ch)) depth++;
    else if (CLOSE_BRACKETS.includes(ch)) depth--;
    else if (depth === 0) {
      if (COMPOSITE_RELATION.test(text.slice(i))) {
        i++;
        continue;
      }
      if (ch === '=' || ch === ':') return i;
    }
  }
  return -1;
};

const hasRelation = (text: string): boolean => {
  let depth = 0;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (OPEN_BRACKETS.includes(ch)) depth++;
    else if (CLOSE_BRACKETS.includes(ch)) depth--;
    else if (depth === 0 && (ch === '=' || ch === '<' || ch === '>')) return true;
  }
  return false;
};

export const parseDefinition = (input: string): ParsedDefinition => {
  const content = normalizeFunctionNames((input ?? '').trim());
  if (!content) return { label: undefined, content: '', isImplicit: false };

  const sep = findSeparator(content);
  if (sep > 0) {
    const lhs = content.slice(0, sep).trim();
    const rhs = content.slice(sep + 1).trim();

    if (isValidLabel(lhs)) {
      return {
        label: lhs,
        content: rhs,
        isImplicit: content[sep] === ':' || hasRelation(rhs),
      };
    }
  }

  return { label: undefined, content, isImplicit: hasRelation(content) };
};

export const splitRelation = (content: string): { lhs: string; rhs: string } | null => {
  const sep = findSeparator(content);
  if (sep <= 0 || content[sep] === ':') return null;

  return {
    lhs: content.slice(0, sep).trim(),
    rhs: content.slice(sep + 1).trim(),
  };
};

export const normalizeToZeroForm = (content: string): string => {
  const relation = splitRelation(content);
  if (!relation || !relation.lhs || !relation.rhs) return content;

  return `(${relation.lhs}) - (${relation.rhs})`;
};

export const formatDefinition = (
  label: string | undefined | null,
  content: string | undefined | null,
  isImplicit?: boolean,
): string => {
  const body = (content ?? '').trim();
  const name = (label ?? '').trim();

  if (!name) return body;
  if (!body) return name;

  return `${name} ${isImplicit ? ':' : '='} ${body}`;
};

export const renameLabel = (definition: string, oldLabel: string, newLabel: string): string => {
  const source = (definition ?? '').trim();
  if (!source || !oldLabel || oldLabel === newLabel) return source;

  try {
    if (source.endsWith(',') || source.endsWith('(')) return '';

    const node = customMath.parse(source);

    const transformNode = node.transform((n: any) => {
      if (n.isSymbolNode && n.name === oldLabel) {
        return new customMath.SymbolNode(newLabel);
      }

      if (n.type === 'AssignmentNode' && n.object && n.object.name === oldLabel) {
        const newNode = n.clone();
        newNode.object.name = newLabel;
        return newNode;
      }
      return n;
    });
    return transformNode.toString();
  } catch (error) {
    console.error('Error in renaming label', error);

    // \\b, not \b: inside a template literal \b is a backspace character
    // the fallback never matched anything
    const regex = new RegExp(`\\b${oldLabel}\\b`, 'g');
    return source.replace(regex, newLabel);
  }
};
