import type { DaffDocsBuilder } from '../../config/builder';
import type {
  DaffDocKind ,
  DaffArticleDoc,
  DaffDocsNavIndex,
} from '../../contract';
import { guideNavItem } from '../../shared/nav-items';
import { breadcrumbs } from '../../shared/plugins/breadcrumbs';
import { requireSources } from '../../shared/require-sources';
import { pageFields } from '../../shared/serialize';
import {
  MARKDOWN_AND_ORDER,
  transformGuide,
} from '../../shared/transforms';

/**
 * The options of a markdown source.
 */
export interface DaffDocsMarkdownOptions {
  /**
   * The `kind` of the source's pages, which a site can use to tell its kinds of pages apart. Left out, the pages have none.
   */
  kind?: `${DaffDocKind}`;
}

/**
 * Builds a folder of markdown pages, such as `docs/guides`.
 *
 * Each markdown file is a page at the tree's path, without `src/`, `docs/`, `guides/` and its extension.
 * The `index.json` files order the pages of their folder in the tree's navigation index.
 */
export const daffDocsMarkdownBuilder: DaffDocsBuilder<DaffDocsMarkdownOptions, DaffArticleDoc | DaffDocsNavIndex> = {
  name: 'markdown',
  cacheable: true,
  setup: (input, context) => {
    if (typeof input.source !== 'string') {
      throw new Error(`The markdown source of ${input.path} needs one folder as its source`);
    }
    requireSources(input, context.root, '.md files', { include: ['**/*.md'], cwd: input.source });
    const name = context.name;

    const crumbs = context.shared('breadcrumbs', breadcrumbs);
    crumbs.addSource(context.name, input.path, input.title);

    return {
      collections: [{
        name,
        base: input.source,
        include: MARKDOWN_AND_ORDER,
        transform: transformGuide({ name, path: input.path, kind: <DaffDocKind | undefined>input.kind }),
        fields: pageFields,
      }],
      plugins: [crumbs],
      nav: { collections: [name], item: guideNavItem },
    };
  },
};
