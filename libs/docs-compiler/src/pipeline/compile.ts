import * as path from 'node:path';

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

/**
 * What a build did.
 */
export interface DaffDocsBuildResult {
  /**
   * The records of the build.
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
   * The warnings of the build.
   */
  warnings: Array<string>;
  /**
   * Counts of the work that was done, as opposed to reused from the last build.
   */
  stats: {
    files: number;
    extracted: number;
    rendered: number;
    outputs: number;
    /**
     * How long the build took.
     */
    durationMs: number;
  };
}

/**
 * Compiles docs. Keeps what it learned in a build to make the next one faster.
 */
export interface DaffDocsCompiler {
  build: () => Promise<DaffDocsBuildResult>;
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
 * Call `build` again after sources change. The compiler reuses what it can from the last build.
 */
export const daffDocsCreateCompiler = (config: DaffDocsConfig): DaffDocsCompiler => {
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

  const run = async (): Promise<DaffDocsBuildResult> => {
    const start = performance.now();
    const warnings: Array<string> = [];
    const context: DaffDocsContext = {
      config,
      root,
      outDir,
      warn: (message) => {
        warnings.push(message);
      },
    };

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

    return {
      graph: linked.graph,
      files,
      written: written.written,
      removed: written.removed,
      warnings,
      stats: {
        files: extracted.files.length,
        extracted: extracted.extracted,
        rendered: linked.rendered,
        outputs: outputs.length,
        durationMs: Math.round(performance.now() - start),
      },
    };
  };

  return { build: run };
};
