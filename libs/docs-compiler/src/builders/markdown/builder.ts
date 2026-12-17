import type { DaffDocsBuilder } from '../../config/section';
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
 * The options of a markdown section.
 */
export interface DaffDocsMarkdownOptions {
  /**
   * The `kind` of the section's pages, which a site can use to tell its sections apart. Left out, the pages have none.
   */
  kind?: `${DaffDocKind}`;
}

/**
 * Builds a folder of markdown pages, such as `docs/guides`.
 *
 * Each markdown file is a page at the section's path, without `src/`, `docs/`, `guides/` and its extension.
 * The `index.json` files order the pages of their folder in the section's navigation index.
 */
export const daffDocsMarkdownBuilder: DaffDocsBuilder<DaffDocsMarkdownOptions, DaffArticleDoc | DaffDocsNavIndex> = {
  name: 'markdown',
  cacheable: true,
  setup: (section, context) => {
    if (typeof section.source !== 'string') {
      throw new Error(`The markdown section ${section.path} needs one folder as its source`);
    }
    requireSources(section, context.root, '.md files', { include: ['**/*.md'], cwd: section.source });
    const name = context.name;

    const crumbs = context.shared('breadcrumbs', breadcrumbs);
    crumbs.addSection(context.name, section.path, section.title);

    return {
      collections: [{
        name,
        base: section.source,
        include: MARKDOWN_AND_ORDER,
        transform: transformGuide({ name, path: section.path, kind: <DaffDocKind | undefined>section.kind }),
        fields: pageFields,
      }],
      plugins: [crumbs],
      nav: { collections: [name], item: guideNavItem },
    };
  },
};
