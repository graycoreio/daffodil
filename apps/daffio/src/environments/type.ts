export interface DaffioEnvironment {
  production: boolean;
  /**
   * The origin that the site is served from, without a trailing slash.
   * Used to build absolute URLs, such as the Open Graph image of a page.
   */
  siteUrl: string;
  /**
   * Whether search engines may index the site.
   * Turn this off for sites that duplicate www.daff.io, such as next.daff.io, so they don't compete with it in search results.
   */
  indexable: boolean;
}
