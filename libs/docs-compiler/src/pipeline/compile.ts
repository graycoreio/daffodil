import * as path from 'node:path';
import { debuglog } from 'node:util';

import {
  daffDocsExtract,
  DaffDocsExtractCache,
  daffDocsTransformRecord,
} from './extract';
import {
  daffDocsLink,
  DaffDocsRenderCache,
} from './link';
import {
  type DaffDocsPageFields,
  daffDocsSerializeRecord,
} from './serialize';
import type { DaffDocKind } from '../contract';
import {
  daffDocsWriteOutput,
  DaffDocsWriteCache,
} from '../fs/write';
import {
  daffDocsCheckFingerprint,
  daffDocsSaveFingerprint,
} from '../inputs/fingerprint';
import {
  daffDocsCreateInputLog,
  daffDocsHash,
  daffDocsLogInputs,
  daffDocsMergeInputLog,
} from '../inputs/inputs';
import {
  type DaffDocsConfigSource,
  daffDocsConfigSource,
} from '../inputs/source';
import type {
  DaffDocsCollection,
  DaffDocsConfig,
  DaffDocsContext,
  DaffDocsGraph,
  DaffDocsOutputFile,
  DaffDocsRecord,
} from '../model/public_api';
import { ogImagePath } from '../og/image-path';
import { DAFF_DOCS_MARKDOWN_EXTRACTOR } from '../render/extractor';
import {
  type DaffDocsWatcher,
  type DaffDocsWatchOptions,
  watchDocs,
} from '../watch/watch';

/**
 * What a build did.
 */
export interface DaffDocsBuildResult {
  /**
   * The records of the build. Empty when the build was skipped, see `upToDate`.
   */
  graph: DaffDocsGraph;
  /**
   * The absolute paths of the files that the build read or depends on.
   */
  files: Array<string>;
  /**
   * Output files that are new or changed, relative to the output folder.
   */
  written: Array<string>;
  /**
   * Output files that were removed, relative to the output folder.
   */
  removed: Array<string>;
  /**
   * The warnings of the build. When the build was skipped, the warnings of the build that wrote the docs.
   */
  warnings: Array<string>;
  /**
   * Whether the build was skipped because the docs that the last build wrote are up to date:
   * none of the inputs of that build changed, and its outputs are as it wrote them.
   * Only the first build of a compiler can be skipped, see {@link DaffDocsCompileOptions}.
   */
  upToDate: boolean;
  /**
   * Counts of the work that was done, as opposed to reused from the last build.
   */
  stats: {
    files: number;
    extracted: number;
    rendered: number;
    outputs: number;
    /**
     * How long the build took. When it was skipped, how long it took to check that the docs are up to date.
     */
    durationMs: number;
  };
}

/**
 * Options for {@link daffDocsCreateCompiler}.
 */
export interface DaffDocsCompileOptions {
  /**
   * Build even if the docs are up to date. Defaults to `false`.
   *
   * Otherwise, the first build of a compiler for a config that {@link daffDocsLoadConfig} loaded is skipped
   * when the docs in the output folder are up to date.
   * After every build that succeeds, the compiler saves the hash of every input and output of the build
   * in {@link DAFF_DOCS_FINGERPRINT_FILE} in the output folder. The next compiler checks them before it builds.
   */
  force?: boolean;
}

/**
 * Compiles docs. Keeps what it learned in a build to make the next one faster.
 */
export interface DaffDocsCompiler {
  /**
   * Builds the docs once. Fails while the compiler is watching, since the watcher builds the docs then.
   */
  build: () => Promise<DaffDocsBuildResult>;
  /**
   * Builds the docs, then builds them again whenever a source file changes, until the watcher is closed.
   * Resolves after the first build, once the files are watched. Fails while the compiler is already watching.
   */
  watch: (options?: DaffDocsWatchOptions) => Promise<DaffDocsWatcher>;
}

/**
 * Runs each plugin's `derive` hook in order.
 * Derived records are transformed, and are visible to the plugins that come later.
 */
const derive = (records: Array<DaffDocsRecord>, config: DaffDocsConfig, context: DaffDocsContext): Array<DaffDocsRecord> =>
  (config.plugins ?? []).reduce((acc, plugin) => {
    if (!plugin.derive) {
      return acc;
    }
    const derived = plugin.derive(acc, context)
      .map((record) => daffDocsTransformRecord(record, config.collections, config.plugins ?? [], context))
      .filter((record) => record !== null);
    return [...acc, ...derived];
  }, records);

/**
 * The emit stage. Serializes every record that has an output path, then adds the files from the plugins' `emit` hooks.
 */
const debug = debuglog('daff-docs');

/**
 * Returns why the builds of a config can't be skipped, or `undefined` if they can.
 */
const untracked = (config: DaffDocsConfig, source: DaffDocsConfigSource | undefined): string | undefined => {
  if (!source) {
    return 'the config was not loaded from a file by daffDocsLoadConfig, or its functions were replaced';
  }
  if (source.untracked) {
    return source.untracked;
  }
  const plugin = (config.plugins ?? []).find((candidate) => !candidate.cacheable);
  return plugin ? `the plugin ${plugin.name} is not cacheable` : undefined;
};

/**
 * Returns what is written for a page, with the path of its Open Graph image if the config renders images.
 */
const serializePage = (record: DaffDocsRecord, config: DaffDocsConfig, fields?: DaffDocsCollection['fields']): object => {
  const page: DaffDocsPageFields & { kind?: DaffDocKind } = daffDocsSerializeRecord(record, fields);
  const image = config.openGraph ? ogImagePath(page) : undefined;
  return image ? { ...page, og: { image }} : page;
};

const emit = (graph: DaffDocsGraph, config: DaffDocsConfig, context: DaffDocsContext): Array<DaffDocsOutputFile> => {
  const serializers = new Map(config.collections.map((collection) => [
    collection.name,
    collection.serialize ?? ((record: DaffDocsRecord) => serializePage(record, config, collection.fields)),
  ]));

  const files = [
    ...graph.records
      .filter((record) => !!record.outputPath)
      .map((record) => ({
        path: <string>record.outputPath,
        content: JSON.stringify((serializers.get(record.collection) ?? ((page: DaffDocsRecord) => serializePage(page, config)))(record), null, 2),
      })),
    ...(config.plugins ?? []).flatMap((plugin) => plugin.emit?.(graph, context) ?? []),
  ];

  const seen = new Set<string>();
  files.forEach((file) => {
    if (seen.has(file.path)) {
      throw new Error(`More than one file is written to ${file.path}`);
    }
    seen.add(file.path);
  });

  return files;
};

/**
 * Creates a compiler for a config.
 *
 * A build has three stages:
 *
 * 1. Extract: every source file becomes records. Files that didn't change are not read again.
 * 2. Link: links and symbols are resolved across all records, and markdown is rendered.
 * 3. Emit: only files whose content changed are written.
 *
 * Call `build` again after sources change, or `watch` to build whenever they change. The compiler reuses what it can from the last build.
 * Its first build is skipped when the docs are up to date, see {@link DaffDocsCompileOptions}.
 */
export const daffDocsCreateCompiler = (config: DaffDocsConfig, options: DaffDocsCompileOptions = {}): DaffDocsCompiler => {
  const root = path.resolve(config.root ?? process.cwd());
  const outDir = path.resolve(root, config.outDir);
  const plugins = config.plugins ?? [];
  const extractors = [
    ...plugins.flatMap((plugin) => plugin.extractors ?? []),
    DAFF_DOCS_MARKDOWN_EXTRACTOR,
  ];
  const extractCache: DaffDocsExtractCache = new Map();
  const renderCache: DaffDocsRenderCache = new Map();
  const writeCache: DaffDocsWriteCache = new Map();
  const source = daffDocsConfigSource(config);
  const notTracked = untracked(config, source);
  // what the builds so far and the config load read, which the fingerprint of the next build is made of
  const inputs = daffDocsCreateInputLog();
  if (source) {
    daffDocsMergeInputLog(inputs, source.inputs);
  }
  let outputHashes = new Map<string, { content: string; hash: string }>();
  let first = true;

  const hashOutputs = (outputs: Array<DaffDocsOutputFile>): Map<string, string> => {
    const next = new Map<string, { content: string; hash: string }>();
    outputs.forEach((file) => {
      const known = outputHashes.get(file.path);
      next.set(file.path, known && known.content === file.content ? known : { content: file.content, hash: daffDocsHash(file.content) });
    });
    outputHashes = next;
    return new Map(Array.from(next, ([file, { hash }]) => [file, hash]));
  };

  /**
   * Returns the result of a build that is skipped, if the docs are up to date.
   */
  const skip = (): DaffDocsBuildResult | undefined => {
    const start = performance.now();
    if (notTracked || !source) {
      debug('docs: the build can not be skipped: %s', notTracked);
      return undefined;
    }
    const checked = daffDocsCheckFingerprint(config, root, outDir, source);
    if (!checked.upToDate) {
      debug('docs: building, since %s', checked.reason);
      return undefined;
    }
    return {
      graph: { records: []},
      files: checked.last.files,
      written: [],
      removed: [],
      warnings: checked.last.warnings,
      upToDate: true,
      stats: {
        files: checked.last.files.length,
        extracted: 0,
        rendered: 0,
        outputs: checked.last.outputs,
        durationMs: Math.round(performance.now() - start),
      },
    };
  };

  const run = async (): Promise<DaffDocsBuildResult> => {
    const start = performance.now();
    const startedAt = Date.now();
    const warnings: Array<string> = [];
    const context: DaffDocsContext = {
      config,
      root,
      outDir,
      warn: (message) => {
        warnings.push(message);
      },
    };

    const log = daffDocsCreateInputLog();
    const built = await daffDocsLogInputs(log, async () => {
      for (const plugin of plugins) {
        await plugin.setup?.(context);
      }

      const extracted = daffDocsExtract(config.collections, plugins, extractors, context, extractCache);
      const linked = daffDocsLink(derive(extracted.records, config, context), plugins, context, renderCache);
      const outputs = emit(linked.graph, config, context);
      const written = daffDocsWriteOutput(outDir, outputs, writeCache);
      const files = [
        ...extracted.files,
        ...plugins.flatMap((plugin) => plugin.watch?.(context) ?? []).map((file) => path.resolve(root, file)),
      ];
      return { extracted, linked, outputs, written, files };
    });

    if (source && !notTracked) {
      daffDocsMergeInputLog(inputs, log);
      const notSaved = daffDocsSaveFingerprint({
        config,
        root,
        outDir,
        source,
        inputs: { ...inputs, unstable: log.unstable },
        files: built.files,
        warnings,
        outputs: hashOutputs(built.outputs),
        startedAt,
      });
      if (notSaved) {
        debug('docs: no fingerprint was saved, since %s', notSaved);
      }
    }

    return {
      graph: built.linked.graph,
      files: built.files,
      written: built.written.written,
      removed: built.written.removed,
      warnings,
      upToDate: false,
      stats: {
        files: built.extracted.files.length,
        extracted: built.extracted.extracted,
        rendered: built.linked.rendered,
        outputs: built.outputs.length,
        durationMs: Math.round(performance.now() - start),
      },
    };
  };

  const build = async (): Promise<DaffDocsBuildResult> => {
    const skipped = first && !options.force ? skip() : undefined;
    first = false;
    return skipped ?? run();
  };

  let watching = false;
  // the last call of `build`, so that a watcher that starts during it doesn't write the docs at the same time
  let building: Promise<unknown> = Promise.resolve();

  return {
    build: async () => {
      if (watching) {
        throw new Error('The compiler is watching the docs, and builds them when they change. Close the watcher before you call build.');
      }
      const result = build();
      building = result.catch(() => undefined);
      return result;
    },
    watch: async (watchOptions) => {
      if (watching) {
        throw new Error('The compiler is already watching the docs. Close the watcher before you call watch again.');
      }
      watching = true;
      try {
        await building;
        const watcher = await watchDocs(config, build, watchOptions);
        return {
          close: async () => {
            await watcher.close();
            watching = false;
          },
        };
      } catch (error) {
        watching = false;
        throw error;
      }
    },
  };
};
