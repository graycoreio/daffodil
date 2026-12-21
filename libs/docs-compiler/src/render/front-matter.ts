import {
  parse,
  YAMLParseError,
} from 'yaml';

/**
 * The front matter of a markdown file, and the markdown without it.
 */
export interface DaffDocsFrontMatter {
  /**
   * The fields of the front matter. Empty for a file without front matter.
   */
  data: Record<string, unknown>;
  /**
   * The markdown after the front matter.
   */
  markdown: string;
}

const FRONT_MATTER_REGEX = /^---[ \t]*\r?\n(?:([\s\S]*?)\r?\n)?---[ \t]*(?:\r?\n|$)/;

/**
 * Splits a markdown file into its front matter and its markdown.
 * Front matter is a YAML mapping between two `---` lines at the start of the file.
 *
 * @param content the content of the file.
 * @param path the path of the file, which errors name.
 * @throws for front matter that is not a YAML mapping.
 */
export const daffDocsParseFrontMatter = (content: string, path: string): DaffDocsFrontMatter => {
  const match = FRONT_MATTER_REGEX.exec(content);
  if (!match) {
    return { data: {}, markdown: content };
  }

  let data: unknown;
  try {
    data = parse(match[1] ?? '');
  } catch (error) {
    if (error instanceof YAMLParseError) {
      throw new Error(`The front matter of ${path} is not valid YAML: ${error.message}`, { cause: error });
    }
    throw error;
  }

  if (data === null || data === undefined) {
    return { data: {}, markdown: content.slice(match[0].length) };
  }
  if (typeof data !== 'object' || Array.isArray(data)) {
    throw new Error(`The front matter of ${path} needs to be a list of "key: value" lines.`);
  }

  return { data: <Record<string, unknown>>data, markdown: content.slice(match[0].length) };
};
