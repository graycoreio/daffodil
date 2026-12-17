import * as fs from 'node:fs';
import * as path from 'node:path';

import type { DaffDocsOutputFile } from '../model/public_api';

/**
 * The file in the output folder that lists what the last build wrote.
 */
export const DAFF_DOCS_MANIFEST_FILE = '.docs-compiler.json';

/**
 * Which output files a build changed. Paths are relative to the output folder.
 */
export interface DaffDocsWriteResult {
  /**
   * Files that are new or whose content changed.
   */
  written: Array<string>;
  /**
   * Files that the last build wrote and this build didn't.
   */
  removed: Array<string>;
}

const readIfExists = (file: string): string | undefined => {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return undefined;
  }
};

const readManifest = (outDir: string): Array<string> => {
  const content = readIfExists(path.join(outDir, DAFF_DOCS_MANIFEST_FILE));
  try {
    const files = content ? JSON.parse(content).files : [];
    return Array.isArray(files) ? files : [];
  } catch {
    return [];
  }
};

interface WrittenFile {
  content: string;
  mtimeMs: number;
  size: number;
}

/**
 * What the last builds of a compiler know to be on disk, so that a build doesn't read every output file again.
 * The key is the absolute path of a file.
 */
export type DaffDocsWriteCache = Map<string, WrittenFile>;

const remember = (cache: DaffDocsWriteCache | undefined, target: string, content: string): void => {
  if (cache) {
    const stat = fs.statSync(target);
    cache.set(target, { content, mtimeMs: stat.mtimeMs, size: stat.size });
  }
};

/**
 * Whether the file on disk is the one that the cache remembers with this content.
 * A file that changed on disk since then has another modification time or size.
 */
const isKnown = (cache: DaffDocsWriteCache | undefined, target: string, content: string): boolean => {
  const known = cache?.get(target);
  if (!known || known.content !== content) {
    return false;
  }
  try {
    const stat = fs.statSync(target);
    return stat.mtimeMs === known.mtimeMs && stat.size === known.size;
  } catch {
    return false;
  }
};

/**
 * Writes the files whose content differs from what is on disk,
 * and removes the files that the last build wrote and this one didn't.
 * Files that the compiler didn't write are left alone.
 *
 * @param cache what earlier calls wrote or found on disk. When it's given, a file that the cache knows
 * with the same content, and whose modification time and size didn't change, isn't read again.
 */
export const daffDocsWriteOutput = (outDir: string, files: Array<DaffDocsOutputFile>, cache?: DaffDocsWriteCache): DaffDocsWriteResult => {
  const previous = readManifest(outDir);
  const current = new Set(files.map((file) => file.path));

  const written = files
    .filter((file) => {
      const target = path.join(outDir, file.path);
      if (isKnown(cache, target, file.content)) {
        return false;
      }
      if (readIfExists(target) !== file.content) {
        return true;
      }
      remember(cache, target, file.content);
      return false;
    })
    .map((file) => {
      const target = path.join(outDir, file.path);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, file.content);
      remember(cache, target, file.content);
      return file.path;
    });

  const removed = previous
    .filter((file) => !current.has(file))
    .filter((file) => {
      const target = path.join(outDir, file);
      const exists = fs.existsSync(target);
      fs.rmSync(target, { force: true });
      cache?.delete(target);
      return exists;
    });

  const manifest = JSON.stringify({ files: Array.from(current).sort() }, null, 2);
  if (readIfExists(path.join(outDir, DAFF_DOCS_MANIFEST_FILE)) !== manifest) {
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, DAFF_DOCS_MANIFEST_FILE), manifest);
  }

  return { written, removed };
};
