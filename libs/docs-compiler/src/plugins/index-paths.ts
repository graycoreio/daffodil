import type { DaffDocsPlugin } from '../model/public_api';

/**
 * Resolves links to URL paths that a site serves without a page of their own, such as the path of a section
 * or of a folder of its navigation. A link to one of them is kept as written and is not a dead link.
 * Links that a page or another plugin resolves are resolved by those first.
 *
 * @param paths the URL paths, with a leading slash, such as `/docs/design/components`.
 */
export const daffDocsIndexPaths = (paths: ReadonlyArray<string>): DaffDocsPlugin => {
  const known = new Set(paths);
  const key = Array.from(known).sort().join('\n');
  return {
    name: 'index-paths',
    cacheable: true,
    resolve: {
      link: (href) => known.has(href) ? href : undefined,
      key: () => key,
    },
  };
};
