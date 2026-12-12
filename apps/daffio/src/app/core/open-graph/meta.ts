import {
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
 * Builds the `og:title` tag of a page that shows a doc.
 * A doc that belongs to a package gets the package's name after its title, because titles like "Drivers" repeat across packages.
 * Returns `undefined` for other pages, which leaves crawlers to fall back to the page's title.
 *
 * @param doc the doc that the page shows, if any.
 */
export const daffioGetOgTitleMeta = (doc: DaffBaseDoc | undefined): DaffSeoMetaDefinition | undefined => {
  if (!doc?.title) {
    return undefined;
  }

  const pkg = (doc.breadcrumbs || []).find((breadcrumb) => breadcrumb.label.startsWith('@'));

  return {
    property: 'og:title',
    content: pkg && !doc.title.startsWith(pkg.label) ? `${doc.title} | ${pkg.label}` : doc.title,
  };
};
