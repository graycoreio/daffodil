import type { DaffDocsApiHostDirectiveInheritedField } from '../../../contract';

const REGEX = /(?<field>\w+)(: (?<alias>\w+))?/;

/**
 * Parses a field that a host directive exposes, such as `size: buttonSize`.
 */
export const daffDocsApiParseHostDirectiveField = (field: string): DaffDocsApiHostDirectiveInheritedField => {
  const result = <{ field: string; alias?: string }>(<RegExpExecArray>REGEX.exec(field)).groups;
  return {
    field: result.field,
    parentField: result.alias,
  };
};
