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
  daffDocsPackageId,
  daffDocsPackageName,
} from '../../shared/package-folders';
import { breadcrumbs } from '../../shared/plugins/breadcrumbs';
import { pageFields } from '../../shared/serialize';
import { transformPackageDoc } from '../../shared/transforms';

/**
 * Builds the docs of packages: the READMEs of each package folder and the markdown in its `guides/` folder.
 *
 * `source` lists package folders, such as `libs/*`. Folders without a `package.json` and private packages are left out.
 * The navigation index of the tree lists the packages of all folders, and each package has an index of its own for its pages.
 * A package is named by its `package.json`, and its pages are at its name without the scope,
 * so `tools/schematics`, published as `@daffodil/commerce`, is the package `@daffodil/commerce` at `commerce`.
 * The overview page of a package is described by the `description` of its `package.json`, unless its README has one in its front matter.
 */
export const daffDocsPackagesBuilder: DaffDocsBuilder<object, DaffArticleDoc | DaffDocsNavIndex | DaffDocsNavList> = {
  name: 'packages',
  cacheable: true,
  setup: (input, context) => {
    // a folder without a package.json isn't a package
    const packageFolders = daffDocsPackageFolders(input.source, context.root).filter((pkg) => pkg.packageJson);
    const ids = new Map<string, string>();
    packageFolders.forEach((pkg) => {
      const id = daffDocsPackageId(pkg);
      const other = ids.get(id);
      if (other) {
        throw new Error(`The source of ${input.path} has two packages with the id ${id}, ${other} and ${pkg.folder}`);
      }
      ids.set(id, pkg.folder);
    });
    const groups = daffDocsGroupPackageFolders(packageFolders);
    const docsSource = { name: context.name, path: input.path };

    const collections = Array.from(groups, ([base, packages]): DaffDocsCollection => {
      const packageNames = new Map(packages.map((pkg) => [pkg.name, daffDocsPackageName(pkg)]));
      const packageIds = new Map(packages.map((pkg) => [pkg.name, daffDocsPackageId(pkg)]));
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
          (folder) => packageNames.get(folder) ?? folder,
          (folder) => descriptions.get(folder),
          (folder) => packageIds.get(folder) ?? folder,
        ),
        fields: pageFields,
      };
    });
    const names = collections.map((collection) => collection.name);
    if (!collections.length) {
      throw new Error(`The source of ${input.path} found no folders with a package.json that isn't private in its source, ${[input.source].flat().join(', ')}`);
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
