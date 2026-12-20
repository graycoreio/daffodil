import type { DaffDocsBuilder } from '../../config/builder';
import type {
  DaffArticleDoc,
  DaffDocsNavIndex,
} from '../../contract';
import { install } from '../../shared/install/plugin';
import { guideNavItem } from '../../shared/nav-items';
import { breadcrumbs } from '../../shared/plugins/breadcrumbs';
import { requireSources } from '../../shared/require-sources';
import { pageFields } from '../../shared/serialize';
import {
  MARKDOWN_AND_ORDER,
  transformGuide,
} from '../../shared/transforms';

/**
 * Builds a folder of markdown pages, such as `docs/guides`.
 *
 * Each markdown file is a page at the tree's path, without `src/`, `docs/`, `guides/` and its extension.
 * The `index.json` files order the pages of their folder in the tree's navigation index.
 * A page can show the install commands of a package that a packages or angular-components source reads, with an `install` element.
 */
export const daffDocsMarkdownBuilder: DaffDocsBuilder<object, DaffArticleDoc | DaffDocsNavIndex> = {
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
        transform: transformGuide({ name, path: input.path }),
        fields: pageFields,
      }],
      // the packages builder and the angular-components builder add the packages that `install` elements can show
      plugins: [crumbs, context.shared('install', install)],
      nav: { collections: [name], item: guideNavItem },
    };
  },
};
