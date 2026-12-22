import * as path from 'node:path';

import { daffDocsInputExists } from '../../../inputs/inputs';
import type { DaffDocsApiRoleRule } from '../roles/public_api';

/**
 * A doc of the API pipelines. Docs are mutable objects that each stage adds keys to.
 */
export type ApiDoc = Record<string, any>;

/**
 * How one set of packages is documented.
 */
export interface ApiPipelineConfig {
  name: string;
  /**
   * The absolute path of the folder that the source globs and module ids are relative to.
   */
  basePath: string;
  /**
   * The absolute path of the folder that holds the packages, which the imports of `scope` map to.
   */
  libsPath: string;
  /**
   * The npm scope of the packages, such as `@daffodil`. Imports of `<scope>/*` map to the packages in `libsPath`.
   */
  scope: string;
  /**
   * The globs of the entry points, relative to `basePath`.
   * A file that matches more than one glob is read more than once.
   */
  include: Array<string>;
  /**
   * The globs of the entry points that are left out, relative to `basePath`.
   */
  exclude?: Array<string>;
  /**
   * The URL path of the API docs, such as `/docs/api`. The output files have the same path in the output folder.
   */
  apiPath: string;
  /**
   * Whether docs with the same id as an earlier doc are dropped.
   */
  removeDuplicates: boolean;
  /**
   * Returns the name of a package from its id.
   */
  packageName: (id: string) => string;
  /**
   * Returns the breadcrumbs of the folders above the docs, which start the breadcrumbs of each doc.
   */
  breadcrumbs: () => Array<{ label: string; path: string }>;
  /**
   * Whether the docs are pages of their own, which have a `type`, a file, a route and a search entry.
   * The design and storefront API docs are not. The component page of their package embeds them,
   * and a link to one of them points at that page.
   */
  pages: boolean;
  /**
   * The roles of the docs, tried in order before the roles of any TypeScript code.
   */
  roles?: ReadonlyArray<DaffDocsApiRoleRule>;
}

/**
 * A group of the component pages of a library, as the angular-components builder takes it.
 */
export interface ComponentGroup {
  /**
   * The folder of the group's pages under the library's path, `''` for the library's path itself.
   */
  path: string;
  /**
   * The glob of the group's component folders, relative to the library's folder.
   */
  source: string;
}

/**
 * A component library whose packages are shown on component pages.
 */
export interface ComponentLibrary {
  /**
   * The absolute path of the library's folder.
   */
  folder: string;
  /**
   * The URL path of the library's pages, such as `/docs/design`.
   */
  path: string;
  /**
   * The groups of its component pages. A folder belongs to the first group whose glob matches it.
   */
  groups: ReadonlyArray<ComponentGroup>;
}

/**
 * The component page of a component folder.
 */
export interface ComponentPage {
  /**
   * The key of the component's package in the API docs that component pages embed.
   */
  key: string;
  /**
   * The URL path of the page.
   */
  path: string;
}

/**
 * Returns the key of a component's package in the API docs that component pages embed.
 *
 * @param libraryPath the URL path of the library, such as `/docs/design`.
 * @param folder the component folder, relative to the library's folder, such as `button` or `src/core/sticky`.
 */
export const componentKey = (libraryPath: string, folder: string): string => `${libraryPath}:${folder}`;

/**
 * Returns the part of a glob before its first segment with a wildcard, such as `src/core` for `src/core/*`.
 */
const globBase = (glob: string): string => {
  const segments = glob.split('/');
  const dynamic = segments.findIndex((segment) => /[*?[\]{}()!]/.test(segment));
  return segments.slice(0, dynamic < 0 ? segments.length : dynamic).join('/');
};

/**
 * Returns the group of a component folder and the id of its page in the library, or `undefined` if no group matches it.
 * The id is the group's path followed by the folder without the part of the group's glob before its wildcards,
 * so `src/core/sticky` in the group `{ path: 'behaviors', source: 'src/core/*' }` is `behaviors/sticky`.
 *
 * @param folder the folder relative to the library's folder.
 */
export const componentPageId = (groups: ReadonlyArray<ComponentGroup>, folder: string): string | undefined => {
  if (!folder) {
    return undefined;
  }
  const group = groups.find((candidate) => path.posix.matchesGlob(folder, candidate.source));
  if (!group) {
    return undefined;
  }
  const base = globBase(group.source);
  const name = base ? folder.slice(base.length + 1) : folder;
  return [group.path, name].filter(Boolean).join('/');
};

/**
 * Returns the component page that shows the API docs of a source file:
 * the page of the nearest folder above the file, inside a library, that is a component folder.
 * A component folder has a README and is matched by a group of its library.
 * Remembers the READMEs it looked for.
 */
export interface ComponentPageLookup {
  (file: string): ComponentPage | undefined;
  /**
   * The absolute paths of the READMEs that were looked for, whether they exist or not.
   */
  files: () => Array<string>;
}

/**
 * Looks up component pages the way the angular-components builder places their READMEs.
 * With the groups of `libs/design` in daffio's config, a symbol of `libs/design/button/src/button.component.ts`
 * is shown on `/docs/design/components/button`, from `libs/design/button/README.md`.
 */
export const createComponentPageLookup = (libraries: ReadonlyArray<ComponentLibrary>): ComponentPageLookup => {
  const readmes = new Map<string, boolean>();
  const exists = (readme: string): boolean => {
    if (!readmes.has(readme)) {
      readmes.set(readme, daffDocsInputExists(readme));
    }
    return <boolean>readmes.get(readme);
  };
  const lookup = (file: string): ComponentPage | undefined => {
    const library = libraries.find((candidate) => file.startsWith(`${candidate.folder}/`));
    if (!library) {
      return undefined;
    }
    const folders = path.posix.relative(library.folder, path.posix.dirname(file)).split('/').filter(Boolean);
    for (let i = folders.length; i > 0; i--) {
      const folder = folders.slice(0, i).join('/');
      const id = componentPageId(library.groups, folder);
      if (id !== undefined && exists(path.posix.join(library.folder, folder, 'README.md'))) {
        return { key: componentKey(library.path, folder), path: `${library.path}/${id}` };
      }
    }
    return undefined;
  };
  return Object.assign(lookup, { files: () => Array.from(readmes.keys()) });
};
