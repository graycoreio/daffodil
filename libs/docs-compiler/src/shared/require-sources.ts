import * as path from 'node:path';

import { daffDocsGlob } from '../fs/glob';

/**
 * Throws if the globs of a section match no file, since a section without docs is a mistake in the config,
 * such as a `source` that points at the wrong folder. Without this, the build succeeds and the section has no pages.
 *
 * @param section the section, which the error names.
 * @param files what the section looked for, such as `.md files`.
 * @param cwd the folder that the globs are relative to, absolute or relative to `root`.
 */
export const requireSources = (
  section: { path: string; source: string | Array<string> },
  root: string,
  files: string,
  { include, exclude = [], cwd }: { include: Array<string>; exclude?: Array<string>; cwd: string },
): void => {
  if (!daffDocsGlob(include, exclude, path.resolve(root, cwd)).length) {
    throw new Error(`The section ${section.path} found no ${files} in its source, ${[section.source].flat().join(', ')}`);
  }
};
