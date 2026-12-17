/**
 * The first line after the title of a component README, and the markdown without both.
 */
export interface LongDescription {
  longDescription: string;
  markdown: string;
}

const LONG_DESCRIPTION_REGEX = /# .*\r?\n+(.*)\r?\n*/;

/**
 * Pulls the first line after the title out of a component README.
 * The page shows the title and the description in its header, so they are removed from the content.
 */
export const extractLongDescription = (markdown: string, sourcePath: string): LongDescription => {
  const match = LONG_DESCRIPTION_REGEX.exec(markdown);
  if (!match) {
    throw new Error(`${sourcePath} needs a "# Title" line followed by a description.`);
  }
  return {
    longDescription: match[1],
    markdown: markdown.replace(match[0], ''),
  };
};

/**
 * Removes the paragraph that wraps rendered inline markdown, since the description is shown inline.
 */
export const stripParagraph = (html: string): string =>
  html.replaceAll(/(^<p>)|(<\/p>(\n)*$)/gm, '');
