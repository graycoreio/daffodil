import {
  DAFF_DOCS_OG_IMAGE_DEFAULT_PATH,
  DaffBaseDoc,
} from '@daffodil/docs-compiler/contract';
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
  content: `${siteUrl}/assets/${doc?.og?.image ?? DAFF_DOCS_OG_IMAGE_DEFAULT_PATH}`,
});

/**
 * Builds the title of a page that shows a doc.
 * A doc with a title for its meta tags, which its author wrote in the front matter of its file, uses that title as it is.
 * Any other doc that belongs to a package gets the package's name after its title, because titles like "Drivers" repeat across packages.
 * Returns `undefined` for other pages.
 *
 * @param doc the doc that the page shows, if any.
 */
export const daffioGetDocTitle = (doc: DaffBaseDoc | undefined): string | undefined => {
  if (doc?.meta?.title) {
    return doc.meta.title;
  }

  const title = doc?.title;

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
