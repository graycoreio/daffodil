/**
 * What a page says about itself to search engines and link previews, which a site puts in the meta tags of the page.
 */
export interface DaffDocMeta {
  /**
   * The title of the page for the `<title>` element and the `og:title` meta tag,
   * written for readers who don't know the docs. Only a page whose author wrote one has it.
   * For any other page, use the `title` of the doc.
   */
  title?: string;
  /**
   * A summary of the page in plain text, for the `description` meta tag.
   * It is at most {@link DAFF_DOCS_META_DESCRIPTION_MAX_LENGTH} characters long.
   * A page without text to describe it has none.
   */
  description?: string;
}
