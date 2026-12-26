import type {
  DefinitionNode,
  NamedTypeNode,
  SelectionSetNode,
} from 'graphql';

import type { PlatformSchema } from '../graphql/platform-types';

/**
 * A field or a type of a document that the schema does not have.
 */
export interface UnknownSelection {
  /**
   * Where the name of the field or type is in the document.
   */
  offset: number;
  /**
   * The field with the type that it is selected on, such as `Cart.itemz`, or the type.
   */
  name: string;
  kind: 'field' | 'type';
}

/**
 * Finds the fields and types of a document that the schema does not have.
 *
 * A field is looked up on the type that the selection set around it has: the type that the parent field returns,
 * or the type that a fragment is on. What an unknown field or a fragment on an unknown type selects is not checked.
 * A fragment that is spread is not followed: it is checked where it is defined.
 *
 * @param definitions - The operations and fragments of the document.
 * @param schema - The schema of the version of the platform to check against.
 */
export const findUnknownFields = (definitions: ReadonlyArray<DefinitionNode>, schema: PlatformSchema): Array<UnknownSelection> => {
  const unknown: Array<UnknownSelection> = [];

  /**
   * Whether the schema has the type that a fragment is on. Records the type when it does not.
   */
  const isKnown = (condition: NamedTypeNode): boolean => {
    if (!schema.fields.has(condition.name.value)) {
      unknown.push({ offset: condition.loc.start, name: condition.name.value, kind: 'type' });
      return false;
    }
    return true;
  };

  const walk = (selectionSet: SelectionSetNode, type: string): void => {
    const fields = schema.fields.get(type);
    if (!fields) {
      return;
    }
    selectionSet.selections.forEach((selection) => {
      if (selection.kind === 'InlineFragment') {
        if (!selection.typeCondition || isKnown(selection.typeCondition)) {
          walk(selection.selectionSet, selection.typeCondition?.name.value || type);
        }
      } else if (selection.kind === 'Field' && !selection.name.value.startsWith('__')) {
        if (!fields.has(selection.name.value)) {
          unknown.push({ offset: selection.name.loc.start, name: `${type}.${selection.name.value}`, kind: 'field' });
        } else if (selection.selectionSet && fields.get(selection.name.value)) {
          walk(selection.selectionSet, fields.get(selection.name.value));
        }
      }
    });
  };

  definitions.forEach((definition) => {
    if (definition.kind === 'OperationDefinition') {
      walk(definition.selectionSet, schema.roots[definition.operation]);
    } else if (definition.kind === 'FragmentDefinition' && isKnown(definition.typeCondition)) {
      walk(definition.selectionSet, definition.typeCondition.name.value);
    }
  });

  return unknown;
};
