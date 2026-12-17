import type { DaffDocsTsDocument } from '../ts/symbol/public_api';

/**
 * Which fields are written for a symbol.
 *
 * - `type`: the properties and methods of an interface, a type alias or an enum.
 * - `class`: those of a type, with default values and the constructor.
 * - `service`: those of a class, with where it is provided.
 * - `directive`: those of a class, with its selector, inputs, outputs and host directives.
 * - `function`: the parameters and what it returns.
 * - `constant`: the type of its value.
 */
export type DaffDocsApiFields = 'type' | 'class' | 'service' | 'directive' | 'function' | 'constant';

/**
 * A role of an API doc, and the symbols that have it.
 *
 * @example Classes that validate something
 * ```ts
 * const validator: DaffDocsApiRoleRule = {
 *   role: 'validator',
 *   matches: (symbol) => symbol.docType === DaffDocsApiType.CLASS && symbol.name.endsWith('Validator'),
 * };
 * ```
 */
export interface DaffDocsApiRoleRule {
  /**
   * The role, such as `service`.
   */
  role: string;
  /**
   * Whether a symbol has the role. A symbol gets the role of the first rule that matches it.
   * Left out, only symbols with the role in their `@role` tag have it.
   */
  matches?: (symbol: DaffDocsTsDocument) => boolean;
  /**
   * Which fields are written for the symbols of the role. Left out, what the symbol is decides it,
   * so a class gets the fields of a class. `service` and `directive` only apply to classes.
   */
  fields?: DaffDocsApiFields;
}
