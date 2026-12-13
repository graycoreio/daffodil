import {
  DaffApiDocBase,
  DaffBaseDoc,
  daffDocsGetOgImagePath,
} from '@daffodil/docs-utils';
import { DaffSeoMetaDefinition } from '@daffodil/seo';

/**
 * Builds the `og:image` tag of a page.
 * Crawlers only accept absolute URLs, so the image's path is appended to the site's URL.
 *
 * @param siteUrl the origin that the site is served from, without a trailing slash.
 * @param doc the doc that the page shows, if any.
 */
export const daffioGetOgImageMeta = (siteUrl: string, doc: DaffBaseDoc | undefined): DaffSeoMetaDefinition => ({
  property: 'og:image',
  content: `${siteUrl}/assets/${daffDocsGetOgImagePath(doc)}`,
});

/**
 * Builds the title of a page that shows a doc.
 * A doc that belongs to a package gets the package's name after its title, because titles like "Drivers" repeat across packages.
 * The doc of an API symbol has a name instead of a title.
 * Returns `undefined` for other pages.
 *
 * @param doc the doc that the page shows, if any.
 */
export const daffioGetDocTitle = (doc: DaffBaseDoc | undefined): string | undefined => {
  const title = doc?.title || (<Partial<DaffApiDocBase>>doc)?.name;

  if (!title) {
    return undefined;
  }

  const pkg = (doc.breadcrumbs || []).find((breadcrumb) => breadcrumb.label.startsWith('@'));

  return pkg && !title.startsWith(pkg.label) ? `${title} | ${pkg.label}` : title;
};

/**
 * Builds the `og:title` tag of a page that shows a doc.
 * Returns `undefined` for other pages, which leaves crawlers to fall back to the page's title.
 *
 * @param doc the doc that the page shows, if any.
 */
export const daffioGetOgTitleMeta = (doc: DaffBaseDoc | undefined): DaffSeoMetaDefinition | undefined => {
  const title = daffioGetDocTitle(doc);

  return title ? { property: 'og:title', content: title } : undefined;
};
