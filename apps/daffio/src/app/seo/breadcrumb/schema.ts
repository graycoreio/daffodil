import { DaffBaseDoc } from '@daffodil/docs-compiler/contract';
import { DaffSeoBreadcrumbListSchema } from '@daffodil/seo';

/**
 * Builds the `BreadcrumbList` schema of a page that shows a doc.
 * Crawlers only accept absolute URLs, so each breadcrumb's path is appended to the site's URL.
 * Returns `undefined` for pages that don't show a doc and for docs without breadcrumbs.
 *
 * @param siteUrl the origin that the site is served from, without a trailing slash.
 * @param doc the doc that the page shows, if any.
 */
export const daffioGetBreadcrumbSchema = (siteUrl: string, doc: DaffBaseDoc | undefined): DaffSeoBreadcrumbListSchema | undefined => {
  const breadcrumbs = doc?.breadcrumbs || [];

  if (breadcrumbs.length === 0) {
    return undefined;
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((breadcrumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: breadcrumb.label,
      item: `${siteUrl}${breadcrumb.path}`,
    })),
  };
};
