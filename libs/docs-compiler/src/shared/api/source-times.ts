import * as fs from 'node:fs';
import * as path from 'node:path';

import type { TS } from './ts/typescript';

/**
 * The modification times of the files that a set of docs was read from, by absolute path.
 * A file that does not exist has the time -1.
 */
export type ApiSourceTimes = ReadonlyMap<string, number>;

const mtimeOf = (file: string): number => {
  try {
    return fs.statSync(file).mtimeMs;
  } catch {
    return -1;
  }
};

/**
 * Returns the modification times of the files that a set of docs depends on: every file of the repository
 * that its programs read, and the other files, such as the `package.json` files of the packages.
 *
 * @param startedAt when the files started to be read, in milliseconds. A file that was saved since then may have been read before that,
 * so it gets the time 0, which counts as changed.
 */
export const sourceTimes = (root: string, programs: Iterable<TS.Program>, dependencies: Iterable<string>, startedAt: number): ApiSourceTimes => {
  const files = new Set<string>();
  for (const program of programs) {
    program.getSourceFiles().forEach((file) => {
      const absolute = path.posix.resolve(program.getCurrentDirectory(), file.fileName);
      if (absolute.startsWith(`${root}/`) && !absolute.includes('/node_modules/')) {
        files.add(absolute);
      }
    });
  }
  for (const file of dependencies) {
    files.add(file);
  }
  return new Map(Array.from(files).sort().map((file) => {
    const mtimeMs = mtimeOf(file);
    return [file, Math.floor(mtimeMs) > startedAt ? 0 : mtimeMs];
  }));
};

/**
 * Whether a file changed, appeared or went away since the times were taken.
 */
export const haveSourcesChanged = (times: ApiSourceTimes): boolean => {
  for (const [file, mtimeMs] of times) {
    if (mtimeOf(file) !== mtimeMs) {
      return true;
    }
  }
  return false;
};
