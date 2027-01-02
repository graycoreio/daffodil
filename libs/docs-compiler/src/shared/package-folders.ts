import * as path from 'node:path';
import {
  globSync,
  isDynamicPattern,
} from 'tinyglobby';

import {
  daffDocsLogGlob,
  daffDocsReadInput,
} from '../inputs/inputs';

/**
 * The fields of a `package.json` that the builders read.
 */
export interface DaffDocsPackageJson {
  name?: string;
  description?: string;
  private?: boolean;
}

/**
 * A package folder that the `source` of a source matches.
 */
export interface DaffDocsPackageFolder {
  /**
   * The path of the folder relative to the root, such as `libs/cart`.
   */
  folder: string;
  /**
   * The folder that holds the package folder, relative to the root, such as `libs`.
   */
  base: string;
  /**
   * The name of the folder, such as `cart`.
   */
  name: string;
  /**
   * The folder's `package.json`, if it has one.
   */
  packageJson?: DaffDocsPackageJson;
}

/**
 * Returns the `source` of a source as a list of globs.
 */
export const daffDocsSourceGlobs = (source: string | ReadonlyArray<string>): Array<string> =>
  typeof source === 'string' ? [source] : [...source];

/**
 * Reads the `package.json` of a folder. Returns `undefined` if there is none or it isn't JSON.
 * The file is an input of the build, see `cacheable`.
 */
export const daffDocsReadPackageJson = (folder: string): DaffDocsPackageJson | undefined => {
  try {
    const content = daffDocsReadInput(path.join(folder, 'package.json'));
    return content === undefined ? undefined : JSON.parse(content);
  } catch {
    return undefined;
  }
};

const GLOB_IGNORE = ['**/node_modules/**'];

/**
 * Returns the folders that one glob matches. The glob and its matches are inputs of the build.
 */
const globFolders = (pattern: string, root: string): Array<string> => {
  const folders = globSync([pattern], { cwd: root, onlyDirectories: true, ignore: GLOB_IGNORE })
    .map((folder) => folder.replaceAll('\\', '/').replace(/\/$/, ''));
  daffDocsLogGlob({ cwd: root, patterns: [pattern], ignore: GLOB_IGNORE, directories: true }, folders);
  return folders;
};

/**
 * Whether a folder is one of the folders, or is inside one of them.
 */
const isWithin = (folder: string, folders: ReadonlyArray<string>): boolean =>
  folders.some((parent) => folder === parent || folder.startsWith(`${parent}/`));

/**
 * Lists the folders that globs match, in alphabetical order.
 * A glob that starts with `!` leaves out the folders it matches, and the folders inside them.
 * The last glob that matches a folder decides, so a glob that follows a `!` glob can list a folder inside the folders that were left out:
 * `['tools/*', '!tools/eslint', 'tools/eslint/config']` lists `tools/eslint/config` and not `tools/eslint`.
 * Folders whose `package.json` is marked `"private": true` are left out, since they aren't published.
 * The globs, their matches and the `package.json` files are inputs of the build, see `cacheable`.
 *
 * @param root the absolute path that the globs are relative to.
 */
export const daffDocsPackageFolders = (source: string | ReadonlyArray<string>, root: string): Array<DaffDocsPackageFolder> => {
  const globs = daffDocsSourceGlobs(source).map((pattern) => {
    const negated = pattern.startsWith('!');
    const glob = negated ? pattern.slice(1) : pattern;
    // a glob without a wildcard also lists the folders inside its folder, which aren't packages
    const matches = globFolders(glob, root).filter((folder) => negated || isDynamicPattern(glob) || folder === glob.replace(/\/$/, ''));
    return { negated, matches };
  });
  const listed = new Set(globs.filter((glob) => !glob.negated).flatMap((glob) => glob.matches));
  const folders = Array.from(listed).filter((folder) =>
    ![...globs].reverse().find((glob) => glob.negated ? isWithin(folder, glob.matches) : glob.matches.includes(folder))?.negated,
  );
  return folders
    .sort()
    .map((folder) => ({
      folder,
      base: path.posix.dirname(folder),
      name: path.posix.basename(folder),
      packageJson: daffDocsReadPackageJson(path.join(root, folder)),
    }))
    .filter((pkg) => !pkg.packageJson?.private);
};

/**
 * Groups package folders by the folder that holds them, in the order the bases first appear.
 */
export const daffDocsGroupPackageFolders = (folders: ReadonlyArray<DaffDocsPackageFolder>): Map<string, Array<DaffDocsPackageFolder>> =>
  folders.reduce(
    (acc, pkg) => acc.set(pkg.base, [...acc.get(pkg.base) ?? [], pkg]),
    new Map<string, Array<DaffDocsPackageFolder>>(),
  );

/**
 * A glob segment that matches any of the names, like `{cart,product}`.
 */
export const daffDocsNamesGlob = (names: ReadonlyArray<string>): string =>
  names.length === 1 ? names[0] : `{${names.join(',')}}`;

/**
 * The npm scope of a package name, such as `@daffodil`, or `''` for an unscoped name.
 */
export const daffDocsPackageScope = (name: string | undefined): string =>
  name?.startsWith('@') ? name.slice(0, name.indexOf('/')) : '';

/**
 * The name of the package in a folder: the name of its `package.json`, such as `@daffodil/cart`,
 * or the name of the folder if it has none.
 */
export const daffDocsPackageName = (pkg: DaffDocsPackageFolder): string =>
  pkg.packageJson?.name || pkg.name;

/**
 * The id of the package in a folder, which its pages are found by: its name without the scope.
 * `tools/eslint/config`, published as `@daffodil/eslint-config`, is `eslint-config`.
 */
export const daffDocsPackageId = (pkg: DaffDocsPackageFolder): string => {
  const name = daffDocsPackageName(pkg);
  return name.startsWith('@') ? name.slice(name.indexOf('/') + 1) : name;
};
