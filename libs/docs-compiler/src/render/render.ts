import hljs from 'highlight.js';
import bash from 'highlight.js/lib/languages/bash';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import graphql from 'highlight.js/lib/languages/graphql';
import scss from 'highlight.js/lib/languages/scss';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import toc from 'markdown-toc';
import { Marked } from 'marked';
import { markedHighlight } from 'marked-highlight';

import { daffDocsMarkedAlert } from './alert';

hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('ts', typescript);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('scss', scss);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('dockerfile', dockerfile);
hljs.registerLanguage('graphql', graphql);
hljs.registerLanguage('gql', graphql);

/**
 * Matches links that have a scheme or are protocol-relative.
 */
const EXTERNAL_LINK_REGEX = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i;

/**
 * The class of every image that the renderer writes, which the site styles.
 */
export const DAFF_DOCS_IMAGE_CLASS = 'daff-article-image';

/**
 * An image as the renderer writes it.
 */
export interface DaffDocsMarkdownImage {
  src: string;
  width?: number;
  height?: number;
}

const escapeAttribute = (value: string): string => value.replaceAll('"', '&quot;');

/**
 * How the renderer turns names and link targets into URLs.
 */
export interface DaffDocsMarkdownResolvers {
  /**
   * Returns the URL path of the page that documents a symbol, if there is one.
   */
  symbol: (name: string) => string | undefined;
  /**
   * Returns the URL path that a link to another doc resolves to.
   * The link has no anchor. Return `undefined` if nothing answers for the link.
   */
  link: (href: string) => string | undefined;
  /**
   * Called for a link that `link` doesn't resolve, and for an image that `image` says is missing.
   */
  deadLink: (href: string) => void;
  /**
   * Returns the image that the source of an image resolves to.
   * Return `null` for an image that is missing, and `undefined` to keep the source as it is written.
   */
  image?: (href: string) => DaffDocsMarkdownImage | null | undefined;
}

/**
 * Renders markdown to HTML.
 *
 * @param markdown the markdown to render.
 * @param docPath the URL path of the doc that the markdown belongs to, used to resolve anchors on the same page.
 */
export type DaffDocsMarkdownRenderer = (markdown: string, docPath?: string) => string;

/**
 * Links every word that names a documented symbol to the symbol's page.
 */
export const daffDocsLinkSymbols = (text: string, resolve: DaffDocsMarkdownResolvers['symbol']): string =>
  text.replaceAll(/(\w*)/g, (match) => {
    const path = match ? resolve(match) : undefined;
    return path ? `<a href="${path}">${match}</a>` : match;
  });

/**
 * Creates a markdown renderer.
 *
 * - Fenced code is highlighted. Symbols in `ts` blocks and in inline code are linked to their docs.
 * - Links to other docs are resolved to URL paths, and keep their anchors.
 * - Headings get ids that match the slugs in the table of contents.
 * - GitHub alerts are rendered as styled notes.
 * - Images get the {@link DAFF_DOCS_IMAGE_CLASS} class and are loaded lazily. An image that resolves gets its URL and its size.
 */
export const daffDocsCreateMarkdownRenderer = (resolvers: DaffDocsMarkdownResolvers): DaffDocsMarkdownRenderer => {
  // the headings of the doc being rendered, so that repeated headings get unique slugs
  let headings: Array<string> = [];
  let currentPath: string | undefined;

  const resolveHref = (href: string): string => {
    const hashIndex = href.indexOf('#');
    const link = hashIndex < 0 ? href : href.slice(0, hashIndex);
    const anchor = hashIndex < 0 ? '' : href.slice(hashIndex);

    if (!link) {
      // an anchor on the same page is resolved against the doc's path,
      // since an app's base href would otherwise point it at the root
      return anchor.length > 1 && currentPath ? `${currentPath}${anchor}` : href;
    }
    if (EXTERNAL_LINK_REGEX.test(link)) {
      return href;
    }

    const resolved = resolvers.link(link);
    if (resolved === undefined) {
      resolvers.deadLink(link);
      return href;
    }
    return `${resolved}${anchor}`;
  };

  const resolveImage = (href: string): DaffDocsMarkdownImage => {
    if (EXTERNAL_LINK_REGEX.test(href)) {
      return { src: href };
    }
    const resolved = resolvers.image?.(href);
    if (resolved === null) {
      resolvers.deadLink(href);
    }
    return resolved ?? { src: href };
  };

  const marked = new Marked(
    markedHighlight({
      highlight: (code, lang) => {
        const language = hljs.getLanguage(lang) ? lang : 'plaintext';
        const highlighted = hljs.highlight(code, { language }).value;
        return lang === 'ts' || lang === 'typescript'
          ? daffDocsLinkSymbols(highlighted, resolvers.symbol)
          : highlighted;
      },
    }),
    daffDocsMarkedAlert(),
    {
      walkTokens: (token) => {
        if (token.type === 'link') {
          token.href = resolveHref(token.href);
        }
      },
      renderer: {
        heading: (text: string, level: number, raw: string) => {
          const count = headings.filter((heading) => heading === raw).length;
          headings.push(raw);
          return `<h${level} id="${toc.slugify(raw, count > 0 ? { num: count } : undefined)}">${text}</h${level}>`;
        },
        codespan: (text: string) => `<code>${daffDocsLinkSymbols(text, resolvers.symbol)}</code>`,
        image: (href: string, title: string | null, text: string) => {
          const image = resolveImage(href);
          const attributes = [
            `src="${escapeAttribute(image.src)}"`,
            `alt="${escapeAttribute(text)}"`,
            ...title ? [`title="${escapeAttribute(title)}"`] : [],
            ...image.width !== undefined && image.height !== undefined ? [`width="${image.width}"`, `height="${image.height}"`] : [],
            `class="${DAFF_DOCS_IMAGE_CLASS}"`,
            'loading="lazy"',
            'decoding="async"',
          ];
          return `<img ${attributes.join(' ')}>`;
        },
      },
    },
  );

  return (markdown, docPath) => {
    headings = [];
    currentPath = docPath;
    try {
      return <string>marked.parse(markdown);
    } finally {
      currentPath = undefined;
    }
  };
};
