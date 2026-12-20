import type { DaffDocsBuilder } from '../../config/builder';
import type {
  DaffArticleDoc,
  DaffDocsNavIndex,
} from '../../contract';
import type { DaffDocsCollection } from '../../model/public_api';
import { install } from '../../shared/install/plugin';
import { guideNavItem } from '../../shared/nav-items';
import {
  daffDocsGroupPackageFolders,
  daffDocsNamesGlob,
  daffDocsPackageFolders,
  daffDocsPackageScope,
} from '../../shared/package-folders';
import { breadcrumbs } from '../../shared/plugins/breadcrumbs';
import { pageFields } from '../../shared/serialize';
import { transformPackageDoc } from '../../shared/transforms';

/**
 * Builds the docs of packages: the READMEs of each package folder and the markdown in its `guides/` folder.
 *
 * `source` lists package folders, such as `libs/*`. Private packages are left out.
 * The packages of all folders share one navigation index.
 * A package's name is the scope of its `package.json` name followed by the name of its folder,
 * so `tools/schematics`, published as `@daffodil/commerce`, is the package `@daffodil/schematics`.
 *
 * A doc shows the install commands of its package with an `install` element, and of another package with `<install package="...">`.
 */
export const daffDocsPackagesBuilder: DaffDocsBuilder<object, DaffArticleDoc | DaffDocsNavIndex> = {
  name: 'packages',
  cacheable: true,
  setup: (input, context) => {
    const packageFolders = daffDocsPackageFolders(input.source, context.root);
    const groups = daffDocsGroupPackageFolders(packageFolders);
    const docsSource = { name: context.name, path: input.path };

    const collections = Array.from(groups, ([base, packages]): DaffDocsCollection => {
      const scopes = new Map(packages.map((pkg) => [pkg.name, daffDocsPackageScope(pkg.packageJson?.name)]));
      const folders = daffDocsNamesGlob(packages.map((pkg) => pkg.name));
      return {
        name: `${context.name}:${base}`,
        base,
        // every README of a package, at any depth, and its guides
        include: [
          `${folders}/**/README.md`,
          `${folders}/guides/**/*.md`,
          `${folders}/guides/**/index.json`,
        ],
        exclude: ['**/node_modules/**'],
        transform: transformPackageDoc(docsSource, (folder) => [scopes.get(folder), folder].filter(Boolean).join('/')),
        fields: pageFields,
      };
    });
    const names = collections.map((collection) => collection.name);
    if (!collections.length) {
      throw new Error(`The source of ${input.path} found no packages that aren't private in its source, ${[input.source].flat().join(', ')}`);
    }

    const crumbs = context.shared('breadcrumbs', breadcrumbs);
    crumbs.addSource(context.name, input.path, input.title);

    const installPlugin = context.shared('install', install);
    installPlugin.addPackages(context.root, packageFolders);

    return {
      collections,
      plugins: [crumbs, installPlugin],
      nav: { collections: names, item: guideNavItem },
    };
  },
};
