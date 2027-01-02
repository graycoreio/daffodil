import toc from 'markdown-toc';

import { daffDocsParseFrontMatter } from './front-matter';
import { daffDocsGetAssetPath } from '../contract/asset-path';
import { DAFF_DOCS_META_DESCRIPTION_MAX_LENGTH } from '../contract/meta/length';
import type {
  DaffDocsExtractor,
  DaffDocsSourceFile,
} from '../model/public_api';

const TITLE_REGEX = /^#(.*?)$/m;

/**
 * The fields that the front matter of a markdown file can have.
 */
const FRONT_MATTER_FIELDS = ['title', 'description'];

/**
 * Returns a field of the front matter of a file, with its whitespace collapsed.
 * A field that is not text fails the build.
 */
const frontMatterText = (data: Record<string, unknown>, field: string, path: string): string | undefined => {
  if (data[field] === undefined) {
    return undefined;
  }
  const value = data[field];
  const text = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
  if (!text) {
    throw new Error(`The "${field}" in the front matter of ${path} needs to be text.`);
  }
  return text;
};

/**
 * Returns the title and the description in the front matter of a file.
 * A file with any other field, or with a description that is longer than
 * {@link DAFF_DOCS_META_DESCRIPTION_MAX_LENGTH} characters, fails the build.
 */
const readFrontMatter = (data: Record<string, unknown>, path: string): { title?: string; description?: string } => {
  const unknown = Object.keys(data).filter((key) => !FRONT_MATTER_FIELDS.includes(key));
  if (unknown.length) {
    throw new Error(`The front matter of ${path} has ${unknown.map((key) => `"${key}"`).join(', ')}, but only ${FRONT_MATTER_FIELDS.map((key) => `"${key}"`).join(', ')} can be set.`);
  }
  const title = frontMatterText(data, 'title', path);
  const description = frontMatterText(data, 'description', path);
  if (description && description.length > DAFF_DOCS_META_DESCRIPTION_MAX_LENGTH) {
    throw new Error(`The "description" in the front matter of ${path} is ${description.length} characters long. Shorten it to at most ${DAFF_DOCS_META_DESCRIPTION_MAX_LENGTH}, since search engines cut off the rest.`);
  }
  return { title, description };
};

/**
 * Removes the extension from a path, and a trailing `README` or `index` file name.
 */
const toId = (relativePath: string): string => {
  const withoutExtension = relativePath.replace(/\.\w+$/, '');
  const withoutIndex = withoutExtension.replace(/(^|\/)(README|index)$/, '');
  return withoutIndex || withoutExtension;
};

/**
 * The built-in extractor for markdown files. Each file becomes one record.
 *
 * - Front matter, a YAML mapping between two `---` lines at the start of the file, is removed from the markdown.
 *   Its `description` is the description of the page, at most `DAFF_DOCS_META_DESCRIPTION_MAX_LENGTH` characters of text.
 *   Its `title` is the title of the page for search engines and link previews, which the record keeps as `metaTitle`.
 *   It can have no other field. Front matter that breaks these rules fails the build.
 * - The title is the first heading, also for a file with a `title` in its front matter. A file without a heading fails the build.
 * - The id is the path inside the collection without the extension. A `README` or `index` file takes the id of its folder.
 * - The page is at `/<collection>/<id>`, with one slash before a collection that starts with one, and is written to the file that `daffDocsGetAssetPath` gives for that path,
 *   `<collection>/<id>.json` with capital letters made safe.
 */
export const DAFF_DOCS_MARKDOWN_EXTRACTOR: DaffDocsExtractor = {
  name: 'markdown',
  test: (path) => path.endsWith('.md'),
  extract: (file: DaffDocsSourceFile) => {
    const { data, markdown } = daffDocsParseFrontMatter(file.content, file.path);
    const { title: metaTitle, description } = readFrontMatter(data, file.path);
    const title = TITLE_REGEX.exec(markdown)?.[1].trim();
    if (!title) {
      throw new Error(`${file.path} is missing a title. Start the file with a "# Title" line, after its front matter if it has any.`);
    }

    const id = toId(file.relativePath);
    // a collection named after a URL path, like `/docs/guides`, doesn't add a second slash
    const path = `/${file.collection.replace(/^\/+/, '')}/${id}`;

    return [{
      collection: file.collection,
      type: file.type,
      id,
      title,
      path,
      outputPath: daffDocsGetAssetPath(path),
      sourcePath: file.path,
      relativePath: file.relativePath,
      aliases: [file.path],
      ...metaTitle && { metaTitle },
      ...description && { description },
      markdown,
      // markdown-toc adds its own counters to each heading, which are left out
      tableOfContents: toc(markdown).json.map(({ content, slug, lvl }) => ({ content, slug, lvl })),
    }];
  },
};
