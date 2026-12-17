import type { DaffDocsApiRoleRule } from './type';
import {
  DaffDocsApiRole,
  DaffDocsApiType,
} from '../../../contract';

/**
 * The roles of any TypeScript code, which are what the symbols are.
 * They are tried after all other roles, so that every symbol has one.
 */
export const daffDocsTypeScriptApiRoles: ReadonlyArray<DaffDocsApiRoleRule> = [
  { role: DaffDocsApiRole.CLASS, matches: ({ docType }) => docType === DaffDocsApiType.CLASS },
  { role: DaffDocsApiRole.FUNCTION, matches: ({ docType }) => docType === DaffDocsApiType.FUNCTION },
  { role: DaffDocsApiRole.INTERFACE, matches: ({ docType }) => docType === DaffDocsApiType.INTERFACE },
  { role: DaffDocsApiRole.TYPE, matches: ({ docType }) => docType === DaffDocsApiType.TYPE_ALIAS },
  { role: DaffDocsApiRole.ENUM, matches: ({ docType }) => docType === DaffDocsApiType.ENUM },
  { role: DaffDocsApiRole.CONSTANT, matches: ({ docType }) => docType === DaffDocsApiType.CONST },
];
