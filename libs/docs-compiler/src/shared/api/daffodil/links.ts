import * as path from 'node:path';

import type { ApiDoc } from './config';
import type { InlineTagDefinition } from '../jsdoc/inline-tags';

/**
 * What the API pipelines collect about their docs, shared by all of them.
 * A pipeline sees what the pipelines before it collected, so the order they run in matters.
 */
export class ApiLinkState {
  /**
   * Maps a symbol name to the path of its API page.
   */
  readonly symbols: Map<string, string>;
  /**
   * Maps a symbol name to its canonical page, the component page that shows its doc, with the doc's heading.
   */
  readonly canonical: Map<string, string>;
  /**
   * Maps a package to its docs.
   */
  readonly packages = new Map<string, Array<ApiDoc>>();
  /**
   * The paths of the API pages, in order.
   */
  readonly routes: Array<string> = [];
  /**
   * The links in the markdown of the docs that no API doc resolves, such as links to guides by their source file.
   * They are kept as written and resolved against the pages of the build in its link stage.
   */
  readonly unresolvedLinks = new Set<string>();
  /**
   * The names in `{@link}` tags that no symbol resolves yet. Another pipeline can still collect the symbol,
   * so they are kept as written and resolved when every pipeline has run.
   */
  readonly unresolvedSymbols = new Set<string>();

  /**
   * @param before what earlier pipelines collected. The docs can link to its symbols, and the rest of it is left out.
   */
  constructor(before?: ApiLinkState) {
    this.symbols = new Map(before?.symbols);
    this.canonical = new Map(before?.canonical);
  }

  /**
   * Adds what later pipelines collected, in the order they collected it.
   */
  add(later: ApiLinkState): void {
    later.symbols.forEach((page, name) => this.symbols.set(name, page));
    later.canonical.forEach((page, name) => this.canonical.set(name, page));
    later.packages.forEach((docs, key) => this.packages.set(key, [...this.packages.get(key) ?? [], ...docs]));
    this.routes.push(...later.routes);
    later.unresolvedLinks.forEach((link) => this.unresolvedLinks.add(link));
    later.unresolvedSymbols.forEach((name) => this.unresolvedSymbols.add(name));
  }

  /**
   * Returns a string that differs when the page of any symbol does.
   */
  symbolsKey(): string {
    return JSON.stringify([Array.from(this.symbols), Array.from(this.canonical)]);
  }

  /**
   * Returns the page of a symbol. A canonical page wins over the API page.
   */
  resolve(name: string): string | undefined {
    return this.canonical.get(name) ?? this.symbols.get(name);
  }
}

/**
 * Looks up docs by their aliases.
 */
export class AliasMap {
  private readonly map = new Map<string, Array<ApiDoc>>();

  addDoc(doc: ApiDoc): void {
    doc.aliases?.forEach((alias: string) => {
      const docs = this.map.get(alias) ?? [];
      docs.push(doc);
      this.map.set(alias, docs);
    });
  }

  getDocs(alias: string): Array<ApiDoc> {
    return this.map.get(alias) ?? [];
  }
}

/**
 * Links every word that names a symbol to the symbol's page.
 */
export const linkSymbols = (text: string, links: ApiLinkState): string =>
  text?.replaceAll(/(\w*)/g, (match) => {
    const resolved = links.resolve(match);
    return resolved === undefined ? match : `<a href="${resolved}">${match}</a>`;
  });

/**
 * A reference to a symbol, with the page that shows it if it has one.
 */
export interface ApiRef {
  label: string;
  path: string;
}

/**
 * Creates a reference to a symbol. Its path is the symbol's canonical page or API page, or empty.
 */
export const createRef = (text: string, links: ApiLinkState): ApiRef => ({
  label: text,
  path: links.resolve(text) ?? '',
});

const htmlEncode = (text: string): string => text
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll('\'', '&#39;');

interface LinkInfo {
  /**
   * Where the link points. A link to a doc that is shown on no page has none.
   */
  url: string | undefined;
  title: string;
}

/**
 * Returns where a `{@link}` points and its text.
 * A link to one doc points at the doc's path and shows its name in code.
 * An ambiguous or unknown link keeps its URL.
 * A link to a member of a doc that is shown on a component page points at the doc's heading,
 * since the members have no heading of their own there.
 */
const baseLinkInfo = (aliasMap: AliasMap, url: string, title: string | undefined): LinkInfo => {
  if (!url) {
    throw new Error('Invalid url');
  }
  const docs = aliasMap.getDocs(url);
  if (docs.length > 1) {
    return { url, title: title || url };
  }
  if (docs.length === 1) {
    return { url: docs[0].path, title: title || `<code>${htmlEncode(docs[0].name)}</code>` };
  }
  if (url.indexOf('#') > 0) {
    const [link, hash] = url.split('#');
    const info = baseLinkInfo(aliasMap, link, title);
    return { ...info, url: info.url === undefined || info.url.includes('#') ? info.url : `${info.url}#${hash}` };
  }
  if (url.indexOf('/') === -1 && url.indexOf('#') !== 0) {
    return { url, title: title || url };
  }
  return { url, title: title || (url.indexOf('#') === 0 ? url.substring(1) : path.posix.basename(url, '.html')) };
};

/**
 * Returns where a `{@link}` points. A symbol's page wins over the docs that the alias map finds.
 */
export const getLinkInfo = (aliasMap: AliasMap, links: ApiLinkState, url: string, title: string | undefined): LinkInfo => {
  const link = links.canonical.has(url)
    ? links.canonical.get(url)
    : links.symbols.get(url);
  const info = baseLinkInfo(aliasMap, url, title);
  return link ? { ...info, url: link } : info;
};

/**
 * A link target that is the name of a symbol, with or without a member, rather than a URL or a path.
 */
const SYMBOL_TARGET = /^([^#/:]+)(?:#[^/:]*)?$/;

const INLINE_LINK = /(\S+)(?:\s+([\s\S]+))?/;

/**
 * The `{@link target title}` inline tag.
 * A link to a doc that is shown on no page is written as its text.
 * A link that still points at the name of a symbol is added to the unresolved symbols of `links`.
 */
export const linkInlineTag = (aliasMap: AliasMap, links: ApiLinkState): InlineTagDefinition<ApiDoc> => ({
  name: 'link',
  handler: (doc, tagName, description) => description.replace(INLINE_LINK, (match, uri, title) => {
    const info = getLinkInfo(aliasMap, links, uri, title);
    const symbol = info.url?.match(SYMBOL_TARGET)?.[1];
    if (symbol) {
      links.unresolvedSymbols.add(symbol);
    }
    return info.url === undefined ? info.title : `<a href="${info.url}">${info.title}</a>`;
  }),
});
