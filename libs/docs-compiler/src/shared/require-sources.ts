import * as path from 'node:path';

import { daffDocsGlob } from '../fs/glob';

/**
 * Throws if the globs of a source match no file, since a source without docs is a mistake in the config,
 * such as a `source` that points at the wrong folder. Without this, the build succeeds and the source has no pages.
 *
 * @param section the source, which the error names by the path of its tree.
 * @param files what the source looked for, such as `.md files`.
 * @param cwd the folder that the globs are relative to, absolute or relative to `root`.
 */
export const requireSources = (
  section: { path: string; source: string | Array<string> },
  root: string,
  files: string,
  { include, exclude = [], cwd }: { include: Array<string>; exclude?: Array<string>; cwd: string },
): void => {
  if (!daffDocsGlob(include, exclude, path.resolve(root, cwd)).length) {
    throw new Error(`The source of ${section.path} found no ${files} in its source, ${[section.source].flat().join(', ')}`);
  }
};
