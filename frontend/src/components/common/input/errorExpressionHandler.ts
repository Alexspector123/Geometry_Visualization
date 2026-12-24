import { compileExpression } from '@/core/solvers/compiledCache';
import type { Dimension } from '@/interface';
import {
  DEPENDENT_VARIABLE,
  FREE_VARIABLES,
  normalizeToZeroForm,
  parseDefinition,
  splitRelation,
  usesVariable,
} from '@/util/labelHandler';

export interface ExpressionError {
  message: string;
}

// Verify valid expression
export const errorExpressionHandler = (
  definition: string,
  dimension: Dimension,
): ExpressionError | null => {
  const { content } = parseDefinition(definition);
  if (!content) return null;

  if (!compileExpression(normalizeToZeroForm(content))) {
    return {
      message: 'Invalid syntax',
    };
  }

  const dependent = DEPENDENT_VARIABLE[dimension];
  const varies = FREE_VARIABLES[dimension].some((name) => usesVariable(content, name));

  if (usesVariable(content, dependent) && !varies && !splitRelation(content)) {
    return {
      message: `Try adding '${dependent}=' in the beginning of the formula`,
    };
  }

  return null;
};
