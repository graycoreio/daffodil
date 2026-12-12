export interface DaffioEnvironment {
  production: boolean;
  /**
   * The origin that the site is served from, without a trailing slash.
   * Used to build absolute URLs, such as the Open Graph image of a page.
   */
  siteUrl: string;
}
