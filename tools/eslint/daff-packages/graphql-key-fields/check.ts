import type {
  DefinitionNode,
  FieldNode,
  FragmentDefinitionNode,
  SelectionSetNode,
} from 'graphql';

import type { KeyFields } from './type-policies';
import type { PlatformSchema } from '../graphql/platform-types';

/**
 * A selection of an object that leaves out the key fields of its type.
 */
export interface MissingKeyFields {
  /**
   * Where the field is in the document.
   */
  offset: number;
  /**
   * The path of the field from the operation or fragment that has it, such as `Query.cart.items`.
   */
  path: string;
  /**
   * The key fields that the selection has to have.
   */
  keyFields: string;
  /**
   * The types of the objects that the cache could not identify.
   */
  types: Array<string>;
}

/**
 * The result of checking a document.
 */
export interface CheckResult {
  missing: Array<MissingKeyFields>;
  /**
   * The fields that the schema does not have. What they select is not checked.
   */
  unknownFields: Array<string>;
  /**
   * The fragments that are spread but not defined. The selections that spread them are not checked.
   */
  unresolvedSpreads: Array<string>;
  /**
   * The types with key fields that could not be read. Selections of them are not checked.
   */
  unreadableKeyFields: Array<string>;
}

/**
 * Finds the selections of a document that leave out the key fields of what they select.
 *
 * The check is local to a selection set. For each object type that a field can return,
 * it collects the fields that the selection set has for that type, through fragment spreads and inline fragments,
 * and compares them with the key fields of the type.
 * The top level of a fragment is not checked: it is checked wherever the fragment is spread.
 *
 * @param definitions - The operations and fragments of the document.
 * @param fragments - The fragments that the document can spread, by name.
 * @param schema - The schema of the version of the platform to check against.
 * @param keyFields - The key fields of each type.
 */
export const findMissingKeyFields = (
  definitions: ReadonlyArray<DefinitionNode>,
  fragments: Map<string, FragmentDefinitionNode>,
  schema: PlatformSchema,
  keyFields: Map<string, KeyFields>,
): CheckResult => {
  const missing: Array<MissingKeyFields> = [];
  const unknownFields = new Set<string>();
  const unresolvedSpreads = new Set<string>();
  const unreadableKeyFields = new Set<string>();

  const applies = (condition: string, type: string): boolean => condition === type || !!schema.possibleTypes.get(condition)?.includes(type);

  /**
   * The key fields of an object type: its own, or those of an interface that it implements.
   */
  const keyFieldsOf = (type: string): [string, KeyFields] | undefined => {
    const owner = keyFields.has(type)
      ? type
      : [...keyFields.keys()].find((candidate) => schema.possibleTypes.get(candidate)?.includes(type));
    return owner ? [owner, keyFields.get(owner)] : undefined;
  };

  /**
   * Collects the names of the fields that a selection set has for an object type.
   * Gives nothing when it spreads a fragment that is not defined.
   */
  const fieldsFor = (selectionSet: SelectionSetNode, type: string, fields = new Set<string>()): Set<string> | undefined => {
    for (const selection of selectionSet.selections) {
      if (selection.kind === 'Field') {
        fields.add(selection.name.value);
        continue;
      }
      const fragment = selection.kind === 'FragmentSpread' ? fragments.get(selection.name.value) : selection;
      if (!fragment) {
        unresolvedSpreads.add(selection.kind === 'FragmentSpread' ? selection.name.value : '');
        return undefined;
      }
      if (
        (!fragment.typeCondition || applies(fragment.typeCondition.name.value, type))
        && !fieldsFor(fragment.selectionSet, type, fields)
      ) {
        return undefined;
      }
    }
    return fields;
  };

  const checkField = (field: FieldNode, type: string, path: string): void => {
    const byKeyFields = new Map<string, Array<string>>();

    (schema.possibleTypes.get(type) || [type]).forEach((objectType) => {
      const [owner, key] = keyFieldsOf(objectType) || [];
      if (!key) {
        return;
      }
      if (key.unreadable) {
        unreadableKeyFields.add(owner);
        return;
      }
      const fields = key.alternatives.length ? fieldsFor(field.selectionSet, objectType) : undefined;
      if (fields && !key.alternatives.some((alternative) => alternative.every((keyField) => fields.has(keyField)))) {
        const description = key.alternatives.map((alternative) => alternative.join(' and ')).join(', or ');
        byKeyFields.set(description, [...(byKeyFields.get(description) || []), objectType]);
      }
    });

    byKeyFields.forEach((types, description) => {
      missing.push({ offset: field.loc.start, path, keyFields: description, types });
    });
  };

  const walk = (selectionSet: SelectionSetNode, type: string, path: string): void => {
    selectionSet.selections.forEach((selection) => {
      if (selection.kind === 'InlineFragment') {
        walk(selection.selectionSet, selection.typeCondition?.name.value || type, path);
      } else if (selection.kind === 'Field' && selection.selectionSet && !selection.name.value.startsWith('__')) {
        const name = `${type}.${selection.name.value}`;
        const fieldType = schema.fields.get(type)?.get(selection.name.value);
        if (fieldType) {
          checkField(selection, fieldType, `${path}.${selection.name.value}`);
          walk(selection.selectionSet, fieldType, `${path}.${selection.name.value}`);
        } else {
          unknownFields.add(name);
        }
      }
    });
  };

  definitions.forEach((definition) => {
    if (definition.kind === 'OperationDefinition') {
      walk(definition.selectionSet, schema.roots[definition.operation], schema.roots[definition.operation]);
    } else if (definition.kind === 'FragmentDefinition') {
      walk(definition.selectionSet, definition.typeCondition.name.value, definition.typeCondition.name.value);
    }
  });

  return {
    missing,
    unknownFields: [...unknownFields],
    unresolvedSpreads: [...unresolvedSpreads],
    unreadableKeyFields: [...unreadableKeyFields],
  };
};
