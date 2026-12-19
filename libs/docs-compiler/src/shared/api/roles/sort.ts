import { DaffDocsApiRole } from '../../../contract';

/**
 * The order in which the API docs of a package are listed.
 */
const ROLE_ORDER: ReadonlyArray<string> = [
  DaffDocsApiRole.COMPONENT,
  DaffDocsApiRole.DIRECTIVE,
  DaffDocsApiRole.PIPE,
  DaffDocsApiRole.SERVICE,
  DaffDocsApiRole.MODULE,
  DaffDocsApiRole.GUARD,
  DaffDocsApiRole.RESOLVER,
  DaffDocsApiRole.REDUCER,
  DaffDocsApiRole.ACTION,
  DaffDocsApiRole.FACADE,
  DaffDocsApiRole.SELECTOR,
  DaffDocsApiRole.PROVIDER,
  DaffDocsApiRole.TOKEN,
  DaffDocsApiRole.OPERATOR,
  DaffDocsApiRole.ERROR,
  DaffDocsApiRole.CLASS,
  DaffDocsApiRole.INTERFACE,
  DaffDocsApiRole.TYPE,
  DaffDocsApiRole.ENUM,
  DaffDocsApiRole.CONSTANT,
  DaffDocsApiRole.FUNCTION,
  DaffDocsApiRole.HELPER,
  DaffDocsApiRole.MODEL_FACTORY,
  DaffDocsApiRole.MOCK,
];

const position = (role: string | undefined): number => {
  const index = role ? ROLE_ORDER.indexOf(role) : -1;
  return index < 0 ? ROLE_ORDER.length : index;
};

/**
 * Returns the docs in the order of their roles. Docs with the same role keep their order,
 * and docs without a role or with a role that a builder added are last.
 */
export const sortByRole = <Doc extends { role?: string }>(docs: ReadonlyArray<Doc>): Array<Doc> =>
  Array.from(docs).sort((a, b) => position(a.role) - position(b.role));
