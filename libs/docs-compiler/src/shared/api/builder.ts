import * as path from 'node:path';

import { apiDocs } from './plugin';
import type { DaffDocsBuilder } from '../../config/builder';
import type {
  DaffApiDoc,
  DaffApiNavDoc,
  DaffApiNavPackageDoc,
  DaffApiPackageDoc,
  DaffDocsNavIndex,
} from '../../contract';
import { folderBreadcrumbs } from '../breadcrumbs';
import {
  daffDocsGroupPackageFolders,
  daffDocsNamesGlob,
  daffDocsPackageFolders,
  daffDocsPackageScope,
} from '../package-folders';
import type { DaffDocsApiRoleRule } from './roles/public_api';
import { breadcrumbs } from '../plugins/breadcrumbs';
import { requireSources } from '../require-sources';

/**
 * The options that every builder of API docs adds to its sources.
 */
export interface DaffDocsApiOptions {
  /**
   * Roles of your own, which are tried before the roles of the builder.
   */
  roles?: ReadonlyArray<DaffDocsApiRoleRule>;
}

/**
 * Creates a builder of API docs, from the JSDoc of the entry points of packages, every `src/index.ts` in a package folder.
 *
 * `source` lists package folders that are in the same folder, such as `libs/*`. Private packages are left out.
 * Each export gets a page at the tree's path, and `index.json` in the tree's folder lists the packages.
 * The imports of other packages with the same npm scope are read from the sources in that folder.
 *
 * The API docs of every source that reads them are generated together, see {@link apiDocs}.
 *
 * @param roles the roles that the docs get, besides those of any TypeScript code.
 */
export const daffDocsApiBuilder = (name: string, roles: ReadonlyArray<DaffDocsApiRoleRule> = []): DaffDocsBuilder<DaffDocsApiOptions, DaffApiDoc | DaffApiPackageDoc | DaffDocsNavIndex<DaffApiNavDoc | DaffApiNavPackageDoc>> => ({
  name,
  cacheable: true,
  setup: (input, context) => {
    const groups = daffDocsGroupPackageFolders(daffDocsPackageFolders(input.source, context.root));
    if (!groups.size) {
      throw new Error(`The source of ${input.path} found no packages that aren't private in its source, ${[input.source].flat().join(', ')}`);
    }
    if (groups.size !== 1) {
      throw new Error(`The API source of ${input.path} needs package folders that are all in one folder, but its source matches ${groups.size} folders`);
    }
    const [[base, packages]] = groups;
    const scope = daffDocsPackageScope(packages.find((pkg) => pkg.packageJson?.name)?.packageJson?.name);
    const include = [`${daffDocsNamesGlob(packages.map((pkg) => pkg.name))}/**/src/index.ts`];
    requireSources(input, context.root, 'src/index.ts files', { include, cwd: base });
    const libsPath = path.posix.join(context.root.replaceAll('\\', '/'), base);
    const plugin = context.shared('api-docs', () => apiDocs());
    // the API docs get their breadcrumbs themselves, so the plugin is not added
    const crumbs = context.shared('breadcrumbs', breadcrumbs);
    crumbs.addSource(context.name, input.path, input.title);

    plugin.addPipeline({
      name: context.name,
      basePath: libsPath,
      libsPath,
      scope,
      include,
      apiPath: input.path,
      removeDuplicates: false,
      packageName: (id) => [scope, id].filter(Boolean).join('/'),
      breadcrumbs: () => folderBreadcrumbs(crumbs.titles(), input.path, input.path),
      pages: true,
      roles: [...input.roles ?? [], ...roles],
    });

    return {
      plugins: [plugin],
      routes: () => plugin.routes(),
    };
  },
});
