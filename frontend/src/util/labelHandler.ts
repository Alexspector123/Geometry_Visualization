import { customMath } from './math';

export const parseDefinition = (input: string) => {
  const content = input.trim();
  const labelMatch = content.match(/^([a-zA-Z0-9_{}]+)\s*([:=])\s*(.*)/);

  if (labelMatch) {
    return {
      label: labelMatch[1],
      isImplicit: labelMatch[2] === ':',
      content: labelMatch[3].trim(),
    };
  }
  const hasEquals = content.includes('=') && !content.startsWith('Point');
  return {
    label: undefined,
    isImplicit: hasEquals,
    content: content,
  };
};

export const formatDefinition = (label: string, content: string, isImplicit: boolean) => {
  const separator = isImplicit ? ':' : '=';
  return `${label} ${separator} ${content}`;
};

export const renameLabel = (definition: string, oldLabel: string, newLabel: string): string => {
  try {
    if (definition.trim().endsWith(',') || definition.trim().endsWith('(')) {
      return '';
    }
    const node = customMath.parse(definition);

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

    const regex = new RegExp(`\\b${oldLabel}\\b`, 'g');
    return definition.replace(regex, newLabel);
  }
};
