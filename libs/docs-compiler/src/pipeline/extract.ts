import * as fs from 'node:fs';
import * as path from 'node:path';

import { daffDocsGlob } from '../fs/glob';
import {
  daffDocsHash,
  daffDocsLogFile,
} from '../inputs/inputs';
import type {
  DaffDocsCollection,
  DaffDocsContext,
  DaffDocsExtractor,
  DaffDocsPlugin,
  DaffDocsRecord,
} from '../model/public_api';

/**
 * Reads a source file, which is an input of the build.
 */
const readSource = (file: string): string => {
  const content = fs.readFileSync(file, 'utf8');
  daffDocsLogFile(file, daffDocsHash(content));
  return content;
};

interface CacheEntry {
  mtimeMs: number;
  size: number;
  records: Array<DaffDocsRecord>;
}

/**
 * The transformed records of each source file, from the last build that read the file.
 * The key is the collection name and the file's absolute path.
 */
export type DaffDocsExtractCache = Map<string, CacheEntry>;

/**
 * Runs a record through its collection's `transform` and then every plugin's `transform`.
 * Returns `null` if any of them drops the record.
 */
export const daffDocsTransformRecord = (
  record: DaffDocsRecord,
  collections: Array<DaffDocsCollection>,
  plugins: Array<DaffDocsPlugin>,
  context: DaffDocsContext,
): DaffDocsRecord | null => {
  const collection = collections.find((c) => c.name === record.collection);
  const transforms = [
    collection?.transform,
    ...plugins.map((plugin) => plugin.transform),
  ].filter((transform) => !!transform);

  return transforms.reduce<DaffDocsRecord | null>(
    (acc, transform) => acc ? transform(acc, context) : null,
    record,
  );
};

export interface DaffDocsExtractResult {
  records: Array<DaffDocsRecord>;
  /**
   * The absolute paths of the files that were read, in order.
   */
  files: Array<string>;
  /**
   * How many of the files were read again, because they are new or changed.
   */
  extracted: number;
}

/**
 * The extract stage. Reads the files of every collection and turns them into transformed records.
 * A file that hasn't changed since the last build keeps its records from the cache.
 */
export const daffDocsExtract = (
  collections: Array<DaffDocsCollection>,
  plugins: Array<DaffDocsPlugin>,
  extractors: Array<DaffDocsExtractor>,
  context: DaffDocsContext,
  cache: DaffDocsExtractCache,
): DaffDocsExtractResult => {
  const used = new Set<string>();
  const files: Array<string> = [];
  let extracted = 0;

  const records = collections.flatMap((collection) => {
    const base = path.resolve(context.root, collection.base);

    return daffDocsGlob(collection.include, collection.exclude ?? [], base).flatMap((relativePath) => {
      const file = path.join(base, relativePath);
      const key = `${collection.name}:${file}`;
      const stat = fs.statSync(file);
      const cached = cache.get(key);
      used.add(key);
      files.push(file);

      if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
        return cached.records;
      }

      const sourcePath = `/${path.relative(context.root, file).replaceAll(path.sep, '/')}`;
      const extractor = extractors.find((e) => e.test(sourcePath));
      if (!extractor) {
        throw new Error(`No extractor for ${sourcePath} in collection ${collection.name}`);
      }

      const fileRecords = extractor.extract({
        collection: collection.name,
        type: collection.type ?? 'article',
        path: sourcePath,
        relativePath,
        content: readSource(file),
      })
        .map((record) => daffDocsTransformRecord(record, collections, plugins, context))
        .filter((record) => record !== null);

      extracted++;
      cache.set(key, { mtimeMs: stat.mtimeMs, size: stat.size, records: fileRecords });
      return fileRecords;
    });
  });

  // forget files that are gone
  Array.from(cache.keys())
    .filter((key) => !used.has(key))
    .forEach((key) => cache.delete(key));

  return { records, files, extracted };
};
