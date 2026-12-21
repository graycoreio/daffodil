/**
 * The longest description of a page, in characters. Search engines cut off a longer description in their results.
 * The compiler shortens the descriptions that it derives from the text of a page to it,
 * and fails for a longer `description` in the front matter of a markdown file.
 */
export const DAFF_DOCS_META_DESCRIPTION_MAX_LENGTH = 160;
