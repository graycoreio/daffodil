import toc from 'markdown-toc';

/**
 * Turns a heading or a name into the slug that a table of contents links to.
 */
export const slugify = (text: string): string => toc.slugify(text);
