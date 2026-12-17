// the full build, so that embedded languages like CSS in a template are highlighted too
import hljs from 'highlight.js';

import type { DaffDocsDesignExampleFile } from '../contract';

/**
 * Highlights the source of an example file as HTML.
 * A file without a language is escaped as plain text.
 */
export const highlightExampleFile = (content: string, language: DaffDocsDesignExampleFile['language']): string =>
  hljs.highlight(content, { language: language || 'plaintext' }).value;
