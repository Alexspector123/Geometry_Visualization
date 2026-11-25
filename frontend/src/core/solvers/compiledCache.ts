import { customMath } from '@/core/math/customMath';

const MAX_CACHED_EXPRESSIONS = 64;

const byExpression = new Map<string, any>();

export const compileExpression = (expression: string): any | null => {
  const trimmed = expression?.trim();
  if (!trimmed) return null;

  const cached = byExpression.get(trimmed);
  if (cached) return cached;

  let compiled: any;
  try {
    compiled = customMath.parse(trimmed).compile();
  } catch {
    return null;
  }

  if (byExpression.size >= MAX_CACHED_EXPRESSIONS) {
    byExpression.delete(byExpression.keys().next().value!);
  }
  byExpression.set(trimmed, compiled);
  return compiled;
};
