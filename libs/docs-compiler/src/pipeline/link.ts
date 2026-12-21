import { createHash } from 'node:crypto';

import { daffDocsGetAssetPath } from '../contract/asset-path';
import type {
  DaffDocsContext,
  DaffDocsGraph,
  DaffDocsImage,
  DaffDocsPlugin,
  DaffDocsRecord,
} from '../model/public_api';
import {
  daffDocsCreateMarkdownRenderer,
  DaffDocsMarkdownRenderer,
} from '../render/render';

interface RenderCacheEntry {
  key: string;
  contents: string;
}

/**
 * The rendered contents of each record from the last build.
 * The key is the record's collection and id.
 */
export type DaffDocsRenderCache = Map<string, RenderCacheEntry>;

const hash = (...parts: Array<string>): string =>
  parts.reduce((acc, part) => acc.update(part).update('\0'), createHash('sha1')).digest('hex');

/**
 * Maps every alias to the record that it resolves to.
 * Two records with the same alias or the same output path fail the build.
 * So does a page whose output path is not the file that `daffDocsGetAssetPath` gives for its path,
 * because a site fetches the page from that file.
 */
const indexRecords = (records: ReadonlyArray<DaffDocsRecord>): Map<string, DaffDocsRecord> => {
  const aliases = new Map<string, DaffDocsRecord>();
  const outputs = new Map<string, DaffDocsRecord>();

  records.forEach((record) => {
    if (record.outputPath) {
      if (record.path && record.outputPath !== daffDocsGetAssetPath(record.path)) {
        throw new Error(`${record.sourcePath ?? record.id} is written to ${record.outputPath}, but its page ${record.path} is read from ${daffDocsGetAssetPath(record.path)}`);
      }
      const other = outputs.get(record.outputPath);
      if (other) {
        throw new Error(`${record.sourcePath ?? record.id} and ${other.sourcePath ?? other.id} are both written to ${record.outputPath}`);
      }
      outputs.set(record.outputPath, record);
    }

    record.aliases?.forEach((alias) => {
      const other = aliases.get(alias);
      if (other) {
        throw new Error(`${record.sourcePath ?? record.id} and ${other.sourcePath ?? other.id} both have the alias ${alias}`);
      }
      aliases.set(alias, record);
    });
  });

  return aliases;
};

export interface DaffDocsLinkResult {
  graph: DaffDocsGraph;
  /**
   * How many records had their markdown rendered again.
   */
  rendered: number;
}

/**
 * The link stage. Resolves links and symbols across all records and renders their markdown,
 * then runs the plugins' `link` hooks.
 */
export const daffDocsLink = (
  records: ReadonlyArray<DaffDocsRecord>,
  plugins: Array<DaffDocsPlugin>,
  context: DaffDocsContext,
  cache: DaffDocsRenderCache,
): DaffDocsLinkResult => {
  const aliases = indexRecords(records);
  const resolvers = plugins.map((plugin) => plugin.resolve).filter((resolve) => !!resolve);
  const policy = context.config.deadLinks ?? 'error';
  // each dead link is listed once per file, however often the file has it
  const deadLinks = new Set<string>();
  let reported = 0;
  const addDeadLink = (source: string | undefined, href: string): void => {
    deadLinks.add(`${source}: ${href}`);
    reported++;
  };
  const resolveLink = (href: string, from: DaffDocsRecord, source = from.sourcePath): string | undefined => aliases.get(href)?.path
    ?? resolvers.reduce<string | undefined>((acc, resolve) => acc ?? resolve.link?.(href, from, source), undefined);
  let current: DaffDocsRecord | undefined;

  const render: DaffDocsMarkdownRenderer = daffDocsCreateMarkdownRenderer({
    symbol: (name) => resolvers.reduce<string | undefined>((acc, resolve) => acc ?? resolve.symbol?.(name), undefined),
    link: (href) => current ? resolveLink(href, current) : aliases.get(href)?.path,
    deadLink: (href) => {
      addDeadLink(current?.sourcePath ?? current?.id, href);
    },
    image: (href) => {
      const from = current;
      return from
        ? resolvers.reduce<DaffDocsImage | null | undefined>((acc, resolve) => acc !== undefined ? acc : resolve.image?.(href, from, from.sourcePath), undefined)
        : undefined;
    },
  });
  const renderFor = (markdown: string, from: DaffDocsRecord): string => {
    current = from;
    try {
      return render(markdown, from.path);
    } finally {
      current = undefined;
    }
  };

  // Rendered markdown depends on what its links and symbols resolve to.
  // It is only reused when all of that is known to be the same as in the last build.
  const cacheable = resolvers.every((resolve) => !!resolve.key);
  const resolutionKey = cacheable
    ? hash(
      ...Array.from(aliases).map(([alias, record]) => `${alias}=${record.path}`).sort(),
      ...resolvers.map((resolve) => resolve.key?.() ?? ''),
    )
    : '';
  const used = new Set<string>();
  let rendered = 0;

  const linked = records.map((record) => {
    if (record.markdown === undefined) {
      return record;
    }

    const cacheKey = `${record.collection}:${record.id}`;
    const key = hash(resolutionKey, record.path ?? '', record.markdown);
    const cached = cache.get(cacheKey);
    used.add(cacheKey);

    if (cacheable && cached?.key === key) {
      return { ...record, contents: cached.contents };
    }

    const before = reported;
    const contents = renderFor(record.markdown, record);
    rendered++;
    // a doc with a dead link is rendered again in the next build, so that the link is reported again
    if (reported === before) {
      cache.set(cacheKey, { key, contents });
    } else {
      cache.delete(cacheKey);
    }
    return { ...record, contents };
  });

  Array.from(cache.keys())
    .filter((key) => !used.has(key))
    .forEach((key) => cache.delete(key));

  const graph = plugins.reduce<DaffDocsGraph>(
    (acc, plugin) => plugin.link ? plugin.link(acc, { ...context, renderMarkdown: renderFor, resolveLink, deadLink: addDeadLink }) : acc,
    { records: linked },
  );

  if (deadLinks.size > 0 && policy !== 'ignore') {
    const message = `Links that don't resolve to a doc:\n${Array.from(deadLinks, (link) => `  ${link}`).join('\n')}`;
    if (policy === 'error') {
      throw new Error(message);
    }
    context.warn(message);
  }

  return { graph, rendered };
};
