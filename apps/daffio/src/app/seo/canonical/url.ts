/**
 * Builds the canonical URL of a page from the URL it was navigated to.
 * Query strings and fragments don't change what a page shows, so they are dropped,
 * along with any trailing slash, to match the URLs in the sitemap.
 *
 * @param siteUrl the origin that the site is served from, without a trailing slash.
 * @param url the URL of the page, relative to the site, such as `/docs/guides?tab=1#setup`.
 */
export const daffioGetCanonicalUrl = (siteUrl: string, url: string): string => {
  const path = url.split(/[?#]/)[0].replace(/\/+$/, '');

  return `${siteUrl}${path || '/'}`;
};
