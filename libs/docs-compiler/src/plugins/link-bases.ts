import * as path from 'node:path';

import type { DaffDocsPlugin } from '../model/public_api';

/**
 * A site that the root-relative links of some source files are relative to.
 */
export interface DaffDocsLinkBase {
  /**
   * A glob of the source files, relative to `root`, such as `src/generated/*.ts`.
   */
  files: string;
  /**
   * The URL that the links are relative to, such as `https://example.com`.
   */
  url: string;
}

/**
 * Resolves root-relative links that no doc resolves, like `/docs/api/storefront`, against the URL of the first base
 * whose glob matches the file that has the link, so that the link becomes `https://shopify.dev/docs/api/storefront`.
 * A link that a page or another plugin resolves is resolved by those first.
 *
 * @param bases the bases, in the order they are tried.
 */
export const daffDocsLinkBases = (bases: ReadonlyArray<DaffDocsLinkBase>): DaffDocsPlugin => ({
  name: 'link-bases',
  cacheable: true,
  resolve: {
    link: (href, _from, source) => {
      if (!source || !href.startsWith('/') || href.startsWith('//')) {
        return undefined;
      }
      const file = source.replace(/^\/+/, '');
      const base = bases.find((candidate) => path.posix.matchesGlob(file, candidate.files));
      return base ? `${base.url.replace(/\/+$/, '')}${href}` : undefined;
    },
    key: () => JSON.stringify(bases),
  },
});
