import { DAFF_DOCS_META_DESCRIPTION_MAX_LENGTH } from '../contract/meta/length';

const PARAGRAPH_REGEX = /<p>([\s\S]*?)<\/p>/g;
const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: '\'',
  nbsp: ' ',
};

/**
 * Returns the text of rendered HTML: without its tags, with its entities decoded and its whitespace collapsed.
 */
const toText = (html: string): string => html
  .replace(/<[^>]*>/g, '')
  .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (entity, decimal: string, hex: string, name: string) => {
    if (decimal || hex) {
      return String.fromCodePoint(decimal ? Number(decimal) : parseInt(hex, 16));
    }
    return ENTITIES[name.toLowerCase()] ?? entity;
  })
  .replace(/\s+/g, ' ')
  .trim();

/**
 * Shortens a description to the sentences that fit in {@link DAFF_DOCS_META_DESCRIPTION_MAX_LENGTH} characters.
 * A description whose first sentence is too long is cut at a word and ends with an ellipsis.
 */
export const daffDocsShortenDescription = (text: string): string => {
  if (text.length <= DAFF_DOCS_META_DESCRIPTION_MAX_LENGTH) {
    return text;
  }

  const sentences = text.slice(0, DAFF_DOCS_META_DESCRIPTION_MAX_LENGTH + 1);
  const end = Math.max(sentences.lastIndexOf('. '), sentences.lastIndexOf('? '), sentences.lastIndexOf('! '));
  if (end > 0) {
    return sentences.slice(0, end + 1);
  }

  const words = text.slice(0, DAFF_DOCS_META_DESCRIPTION_MAX_LENGTH - 1);
  const space = words.lastIndexOf(' ');
  return `${(space > 0 ? words.slice(0, space) : words).replace(/[.,;:]+$/, '')}…`;
};

/**
 * Derives the meta description of a page from its rendered HTML.
 * It is the text of the first paragraph that has text, shortened to at most {@link DAFF_DOCS_META_DESCRIPTION_MAX_LENGTH} characters.
 * Returns `undefined` for HTML without a paragraph that has text.
 */
export const daffDocsDescribeHtml = (html: string): string | undefined => {
  const text = Array.from(html.matchAll(PARAGRAPH_REGEX), ([, paragraph]) => toText(paragraph)).find((paragraph) => !!paragraph);

  return text ? daffDocsShortenDescription(text) : undefined;
};
