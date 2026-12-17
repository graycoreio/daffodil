import type {
  DaffDocsGraph,
  DaffDocsLinkContext,
  DaffDocsOutputFile,
  DaffDocsRecord,
} from '../../model/public_api';

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Replaces every value of `href` attributes that is the link, with or without an anchor, in a string.
 *
 * @param quote the quote around attribute values in the string: `"` in HTML, `\"` in HTML inside JSON.
 */
const replaceHref = (text: string, link: string, url: string, quote: string): string =>
  text.replace(new RegExp(`href=${escapeRegExp(quote)}${escapeRegExp(link)}(?=${escapeRegExp(quote)}|#)`, 'g'), `href=${quote}${url}`);

/**
 * Replaces every link to a symbol, with or without a member, in a string.
 *
 * @param url the page of the symbol, or `null` to leave only the text of the link.
 * A page with an anchor of its own has no anchors for the members of the symbol.
 */
const replaceSymbol = (text: string, name: string, url: string | null, quote: string): string =>
  text.replace(
    new RegExp(`<a href=${escapeRegExp(quote)}${escapeRegExp(name)}(#[^"\\\\]*)?${escapeRegExp(quote)}>([\\s\\S]*?)</a>`, 'g'),
    (_, anchor: string | undefined, label: string) => url === null
      ? label
      : `<a href=${quote}${url}${url.includes('#') ? '' : anchor ?? ''}${quote}>${label}</a>`,
  );

/**
 * The value of an `href` attribute in HTML inside JSON, without its anchor.
 */
const JSON_HREF = /href=\\"([^"\\#]*)(?=\\"|#)/g;

/**
 * Applies a function to every string in a JSON value, and returns a copy.
 */
const mapStrings = (value: unknown, map: (text: string) => string): unknown => {
  if (typeof value === 'string') {
    return map(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => mapStrings(item, map));
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, mapStrings(item, map)]));
  }
  return value;
};

/**
 * Returns the source file of an API doc, from its `sourcePath`, or else the fallback.
 */
const sourceOf = (doc: unknown, fallback: string): string =>
  doc && typeof doc === 'object' && typeof (<{ sourcePath?: unknown }>doc).sourcePath === 'string' && (<{ sourcePath: string }>doc).sourcePath
    ? (<{ sourcePath: string }>doc).sourcePath
    : fallback;

/**
 * The names of symbols that were not known when the docs that link to them were rendered.
 */
export interface UnresolvedSymbols {
  names: ReadonlySet<string>;
  /**
   * Returns the page of a symbol, now that all of them are known.
   */
  resolve: (name: string) => string | undefined;
}

/**
 * Resolves the links in an API doc that were kept as written. Returns a function that replaces them in a string,
 * or `undefined` if there is nothing to replace.
 *
 * @param texts the JSON of the doc.
 */
const resolveIn = (
  texts: ReadonlyArray<string>,
  links: ReadonlySet<string>,
  symbols: UnresolvedSymbols,
  from: DaffDocsRecord,
  source: () => string,
  context: Pick<DaffDocsLinkContext, 'resolveLink' | 'deadLink'>,
): ((text: string, quote: string) => string) | undefined => {
  const replacements: Array<(text: string, quote: string) => string> = [];
  const hrefs = new Set(texts.flatMap((text) => Array.from(text.matchAll(JSON_HREF), ([, href]) => href)));
  links.forEach((link) => {
    if (!hrefs.has(link)) {
      return;
    }
    const url = context.resolveLink(link, from, source());
    if (url === undefined) {
      context.deadLink(source(), link);
    } else {
      replacements.push((text, quote) => replaceHref(text, link, url, quote));
    }
  });
  symbols.names.forEach((name) => {
    if (!hrefs.has(name)) {
      return;
    }
    const url = symbols.resolve(name) ?? null;
    if (url === null) {
      context.deadLink(source(), name);
    }
    replacements.push((text, quote) => replaceSymbol(text, name, url, quote));
  });
  return replacements.length
    ? (text, quote) => replacements.reduce((result, replace) => replace(result, quote), text)
    : undefined;
};

/**
 * Resolves the links in the API docs that no API doc resolved when they were rendered, such as links to guides by
 * their source file, against the pages of the build. The API docs are rendered before the pages are known,
 * so their renderer keeps these links as written. A link that resolves now is replaced by the URL path of its page,
 * and keeps its anchor. A link that doesn't is kept as written and reported as dead, with the source file of its doc.
 *
 * A `{@link}` to a symbol that was not known yet is resolved the same way, so a doc can link to the symbols of every
 * section. If there is no such symbol, the link is replaced by its text and reported as dead.
 *
 * The links are looked for in the files of the API records, which hold JSON, and in the API docs that the
 * component records embed in `api`. The graph is not changed: the records that change are copies.
 *
 * @param isApiRecord whether a record is an API record, whose `apiFiles` are written as they are.
 * @param symbols the symbols that were not known when the docs were rendered.
 */
export const resolveApiLinks = (
  graph: DaffDocsGraph,
  links: ReadonlySet<string>,
  context: Pick<DaffDocsLinkContext, 'resolveLink' | 'deadLink'>,
  isApiRecord: (record: DaffDocsRecord) => boolean,
  symbols: UnresolvedSymbols = { names: new Set(), resolve: () => undefined },
): DaffDocsGraph => {
  if (!links.size && !symbols.names.size) {
    return graph;
  }
  return {
    ...graph,
    records: graph.records.map((record) => {
      if (isApiRecord(record)) {
        const files = (<{ apiFiles?: Array<DaffDocsOutputFile> }>record).apiFiles ?? [];
        // the page file has the source path, the search entry doesn't
        const source = () => files.map((file) => sourceOf(JSON.parse(file.content), '')).find(Boolean) || record.id;
        const replace = resolveIn(files.map((file) => file.content), links, symbols, record, source, context);
        return replace
          ? {
            ...record,
            apiFiles: files.map((file) => ({ ...file, content: replace(file.content, '\\"') })),
          }
          : record;
      }
      const api = (<{ api?: Record<string, Array<unknown>> }>record).api;
      if (api && typeof api === 'object') {
        let changed = false;
        const embedded = Object.fromEntries(Object.entries(api).map(([role, docs]) => [role, docs.map((doc) => {
          const replace = resolveIn([JSON.stringify(doc)], links, symbols, record, () => sourceOf(doc, record.sourcePath ?? record.id), context);
          if (!replace) {
            return doc;
          }
          changed = true;
          return mapStrings(doc, (text) => replace(text, '"'));
        })]));
        return changed ? { ...record, api: embedded } : record;
      }
      return record;
    }),
  };
};
