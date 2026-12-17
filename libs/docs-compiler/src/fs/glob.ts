import { globSync } from 'tinyglobby';

import { daffDocsLogGlob } from '../inputs/inputs';

/**
 * Lists the files that match the globs.
 * Files come in the order of the globs, and alphabetically within a glob.
 * A file that matches more than one glob is listed once, at its first match.
 *
 * The globs and their matches are inputs of the build, see `cacheable`.
 *
 * @param cwd the folder that the globs and the result are relative to.
 */
export const daffDocsGlob = (include: Array<string>, exclude: Array<string>, cwd: string): Array<string> => {
  const seen = new Set<string>();

  return include.flatMap((pattern) => {
    const matches = globSync(pattern, { cwd, ignore: exclude, onlyFiles: true });
    daffDocsLogGlob({ cwd, patterns: [pattern], ignore: exclude, directories: false }, matches.map((file) => file.replaceAll('\\', '/')));
    return matches
      .map((file) => file.replaceAll('\\', '/'))
      .sort()
      .filter((file) => {
        if (seen.has(file)) {
          return false;
        }
        seen.add(file);
        return true;
      });
  });
};
