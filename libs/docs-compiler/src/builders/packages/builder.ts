import type { DaffDocsBuilder } from '../../config/section';
import type {
  DaffDocKind ,
  DaffArticleDoc,
  DaffDocsNavIndex,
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
 * The options of a packages source.
 */
export interface DaffDocsPackagesOptions {
  /**
   * The `kind` of the source's pages, which a site can use to tell its kinds of pages apart. Left out, the pages have none.
   */
  kind?: `${DaffDocKind}`;
}

/**
 * Builds the docs of packages: the READMEs of each package folder and the markdown in its `guides/` folder.
 *
 * `source` lists package folders, such as `libs/*`. Private packages are left out.
 * The packages of all folders share one navigation index.
 * A package's name is the scope of its `package.json` name followed by the name of its folder,
 * so `tools/schematics`, published as `@daffodil/commerce`, is the package `@daffodil/schematics`.
 */
export const daffDocsPackagesBuilder: DaffDocsBuilder<DaffDocsPackagesOptions, DaffArticleDoc | DaffDocsNavIndex> = {
  name: 'packages',
  cacheable: true,
  setup: (section, context) => {
    const groups = daffDocsGroupPackageFolders(daffDocsPackageFolders(section.source, context.root));
    const docsSection = { name: context.name, path: section.path, kind: <DaffDocKind | undefined>section.kind };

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
        transform: transformPackageDoc(docsSection, (folder) => [scopes.get(folder), folder].filter(Boolean).join('/')),
        fields: pageFields,
      };
    });
    const names = collections.map((collection) => collection.name);
    if (!collections.length) {
      throw new Error(`The source of ${section.path} found no packages that aren't private in its source, ${[section.source].flat().join(', ')}`);
    }

    const crumbs = context.shared('breadcrumbs', breadcrumbs);
    crumbs.addSection(context.name, section.path, section.title);

    return {
      collections,
      plugins: [crumbs],
      nav: { collections: names, item: guideNavItem },
    };
  },
};
