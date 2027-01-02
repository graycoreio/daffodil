import type { DaffDocsBuilder } from '../../config/builder';
import type {
  DaffArticleDoc,
  DaffDocsNavIndex,
  DaffDocsNavList,
} from '../../contract';
import type { DaffDocsCollection } from '../../model/public_api';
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
 * The navigation index of the tree lists the packages of all folders, and each package has an index of its own for its pages.
 * A package's name is the scope of its `package.json` name followed by the name of its folder,
 * so `tools/schematics`, published as `@daffodil/commerce`, is the package `@daffodil/schematics`.
 * The overview page of a package is described by the `description` of its `package.json`, unless its README has one in its front matter.
 */
export const daffDocsPackagesBuilder: DaffDocsBuilder<object, DaffArticleDoc | DaffDocsNavIndex | DaffDocsNavList> = {
  name: 'packages',
  cacheable: true,
  setup: (input, context) => {
    const groups = daffDocsGroupPackageFolders(daffDocsPackageFolders(input.source, context.root));
    const docsSource = { name: context.name, path: input.path };

    const collections = Array.from(groups, ([base, packages]): DaffDocsCollection => {
      const scopes = new Map(packages.map((pkg) => [pkg.name, daffDocsPackageScope(pkg.packageJson?.name)]));
      const descriptions = new Map(packages.map((pkg) => [pkg.name, pkg.packageJson?.description]));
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
        transform: transformPackageDoc(
          docsSource,
          (folder) => [scopes.get(folder), folder].filter(Boolean).join('/'),
          (folder) => descriptions.get(folder),
        ),
        fields: pageFields,
      };
    });
    const names = collections.map((collection) => collection.name);
    if (!collections.length) {
      throw new Error(`The source of ${input.path} found no packages that aren't private in its source, ${[input.source].flat().join(', ')}`);
    }

    const crumbs = context.shared('breadcrumbs', breadcrumbs);
    crumbs.addSource(context.name, input.path, input.title);

    return {
      collections,
      plugins: [crumbs],
      nav: { collections: names, item: guideNavItem, split: true },
    };
  },
};
