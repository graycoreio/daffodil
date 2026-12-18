import { DaffDocsApiRole } from '@daffodil/docs-compiler/contract';

/**
 * The labels of the roles of the built-in builders, as a tag and as the heading of a section.
 */
const ROLE_LABELS: Readonly<Record<string, { tag: string; section: string }>> = {
  [DaffDocsApiRole.COMPONENT]: { tag: 'Component', section: 'Components' },
  [DaffDocsApiRole.DIRECTIVE]: { tag: 'Directive', section: 'Directives' },
  [DaffDocsApiRole.PIPE]: { tag: 'Pipe', section: 'Pipes' },
  [DaffDocsApiRole.SERVICE]: { tag: 'Service', section: 'Services' },
  [DaffDocsApiRole.MODULE]: { tag: 'Module', section: 'Modules' },
  [DaffDocsApiRole.GUARD]: { tag: 'Guard', section: 'Guards' },
  [DaffDocsApiRole.RESOLVER]: { tag: 'Resolver', section: 'Resolvers' },
  [DaffDocsApiRole.REDUCER]: { tag: 'Reducer', section: 'Reducers' },
  [DaffDocsApiRole.ACTION]: { tag: 'Action', section: 'Actions' },
  [DaffDocsApiRole.FACADE]: { tag: 'Facade', section: 'Facades' },
  [DaffDocsApiRole.SELECTOR]: { tag: 'Selector', section: 'Selectors' },
  [DaffDocsApiRole.PROVIDER]: { tag: 'Provider', section: 'Providers' },
  [DaffDocsApiRole.TOKEN]: { tag: 'Token', section: 'Tokens' },
  [DaffDocsApiRole.OPERATOR]: { tag: 'Operator', section: 'Operators' },
  [DaffDocsApiRole.ERROR]: { tag: 'Error', section: 'Errors' },
  [DaffDocsApiRole.CLASS]: { tag: 'Class', section: 'Classes' },
  [DaffDocsApiRole.FUNCTION]: { tag: 'Function', section: 'Functions' },
  [DaffDocsApiRole.INTERFACE]: { tag: 'Interface', section: 'Interfaces' },
  [DaffDocsApiRole.ENUM]: { tag: 'Enum', section: 'Enums' },
  [DaffDocsApiRole.TYPE]: { tag: 'Type', section: 'Types' },
  [DaffDocsApiRole.CONSTANT]: { tag: 'Constant', section: 'Constants' },
  [DaffDocsApiRole.HELPER]: { tag: 'Helper', section: 'Helpers' },
  [DaffDocsApiRole.MODEL_FACTORY]: { tag: 'Model Factory', section: 'Model Factories' },
  [DaffDocsApiRole.MOCK]: { tag: 'Mock', section: 'Mocks' },
};

/**
 * Turns a role of a site's own, such as `model-factory`, into words, such as `Model Factory`.
 */
const words = (role: string): string => role.split('-').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

/**
 * Returns the label of a role as a tag, such as `Facade`.
 * A role that the built-in builders don't give is turned into words, so `validator` is `Validator`.
 * A doc without a role, such as a package, has no label.
 */
export const daffDocsApiRoleGetTagLabel = (role: string | undefined): string => role ? ROLE_LABELS[role]?.tag ?? words(role) : '';

/**
 * Returns the label of a role as the heading of a section, such as `Facades`.
 * A role that the built-in builders don't give is turned into words with an `s`, so `validator` is `Validators`.
 * A doc without a role has no label.
 */
export const daffDocsApiRoleGetSectionLabel = (role: string | undefined): string => role ? ROLE_LABELS[role]?.section ?? `${words(role)}s` : '';
