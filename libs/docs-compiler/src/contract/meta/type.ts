/**
 * What a page says about itself to search engines and link previews, which a site puts in the meta tags of the page.
 */
export interface DaffDocMeta {
  /**
   * A summary of the page in plain text, for the `description` meta tag.
   * It is at most {@link DAFF_DOCS_META_DESCRIPTION_MAX_LENGTH} characters long.
   */
  description: string;
}
