import { customMath } from '@/core/math/customMath';

const MAX_CACHED_EXPRESSIONS = 64;

const byExpression = new Map<string, any>();

const byElement = new Map<string, any>();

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
export const registerCompiled = (id: string, expression: string): any | null => {
  const compiled = compileExpression(expression);
  if (compiled) byElement.set(id, compiled);
  else byElement.delete(id);
  return compiled;
};

export const getCompiled = (id: string): any | null => byElement.get(id) ?? null;

export const unregisterCompiled = (id: string) => {
  byElement.delete(id);
};
