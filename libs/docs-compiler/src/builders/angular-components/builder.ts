import * as path from 'node:path';

import type {
  DaffAngularComponentNavDoc,
  DaffPackageGuideDoc,
} from './contract';
import { exampleCollections } from './examples/collections';
import { examples } from './examples/plugin';
import type { DaffDocsBuilder } from '../../config/builder';
import type { DaffDocsNavIndex } from '../../contract';
import { daffDocsInputExists } from '../../inputs/inputs';
import type { DaffDocsCollection } from '../../model/public_api';
import type { ComponentGroup } from '../../shared/api/daffodil/config';
import { apiDocs } from '../../shared/api/plugin';
import { daffDocsAngularApiRoles } from '../../shared/api/roles/public_api';
import { folderBreadcrumbs } from '../../shared/breadcrumbs';
import { install } from '../../shared/install/plugin';
import {
  componentNavItem,
  staticNavRoot,
} from '../../shared/nav-items';
import {
  daffDocsPackageScope,
  daffDocsReadPackageJson,
} from '../../shared/package-folders';
import { breadcrumbs } from '../../shared/plugins/breadcrumbs';
import { longDescription } from '../../shared/plugins/long-description';
import { requireSources } from '../../shared/require-sources';
import { pageFields } from '../../shared/serialize';
import { transformComponentDoc } from '../../shared/transforms';

/**
 * A group of the component pages of an angular-components source, which is a folder of its tree's navigation index.
 */
export interface DaffDocsAngularComponentsGroup {
  /**
   * The title of the group's folder in the navigation index, and the label of its breadcrumb.
   */
  title: string;
  /**
   * The folder of the group's pages under the tree's path, such as `components`.
   */
  path: string;
  /**
   * The glob of the group's component folders, relative to the `source`, such as `*` or `src/core/*`.
   */
  source: string;
}

/**
 * The options of an angular-components source.
 */
export interface DaffDocsAngularComponentsOptions {
  /**
   * The folder of the library's examples, relative to `root`.
   * Defaults to the folder next to the source with `-examples` added to its name, such as `packages/ui-examples`.
   */
  examples?: string;
  /**
   * The navigation folders that the component pages are sorted into, in the order that their globs are tried.
   * Left out, every component folder is a page at its own path in the source.
   *
   * @example Two folders in the navigation
   * ```ts
   * groups: [
   *   { title: 'Components', path: 'components', source: '*' },
   *   { title: 'Behaviors', path: 'behaviors', source: 'src/behaviors/*' },
   * ],
   * ```
   */
  groups?: Array<DaffDocsAngularComponentsGroup>;
}

/**
 * The group of an angular-components source without `groups`: every folder, at its path in the source.
 */
const DEFAULT_GROUPS: ReadonlyArray<ComponentGroup> = [{ path: '', source: '**' }];

/**
 * The entry points that are read before the others of a library.
 *
 * TypeScript names the files of a package that another package imports with absolute paths
 * when it reads them first through the import. Dgeni listed these packages of `@daffodil/design` first,
 * so that their names stay relative, and dropped the duplicate docs.
 * The output depends on this list, and it can't be derived from the imports, so it is a convention of this builder.
 * A library without these packages is not affected.
 */
const FIRST_ENTRY_POINTS = [
  'button/src/index.ts',
  'form/src/index.ts',
  'media-gallery/src/index.ts',
  'menu/src/index.ts',
];

/**
 * The entry points of a library that the builder reads, relative to its source.
 * A component's entry point is `<component>/src/index.ts`. One nested at any depth in a component's folder,
 * such as `article/mermaid/src/index.ts`, is read too, and its docs are shown on the page of the component it is nested in.
 */
export const ANGULAR_COMPONENTS_ENTRY_POINTS: ReadonlyArray<string> = [
  ...FIRST_ENTRY_POINTS,
  '*/src/index.ts',
  '*/*/**/src/index.ts',
  'src/index.ts',
];

/**
 * Builds an Angular component library, such as `libs/design`: one page per component folder.
 *
 * - A component folder is a folder that a group's glob matches and that has a README. Its README is a component page
 *   at the group's path, such as `components/<folder>`.
 * - The README at the base of the source is not read. It is the package's README, and the site renders the library's overview page itself.
 * - Each component page embeds the API docs of its package, which the builder reads from the library's sources.
 * - Each page embeds the examples that it shows, from the examples folder.
 * - A page, or a guide of the same tree, can show the library's install commands with `<install package="...">`.
 * - The navigation index lists a folder for each group that has a path.
 *
 * The library's other markdown, such as its guides, is a markdown source in the same tree.
 * The sources then share one navigation index.
 */
export const daffDocsAngularComponentsBuilder: DaffDocsBuilder<DaffDocsAngularComponentsOptions, DaffPackageGuideDoc | DaffDocsNavIndex<DaffAngularComponentNavDoc>> = {
  name: 'angular-components',
  cacheable: true,
  setup: (input, context) => {
    if (typeof input.source !== 'string') {
      throw new Error(`The angular-components source of ${input.path} needs one folder as its source`);
    }
    const name = context.name;
    const groups: ReadonlyArray<ComponentGroup> = input.groups ?? DEFAULT_GROUPS;
    const root = context.root.replaceAll('\\', '/');
    const folder = path.posix.join(root, input.source);
    const library = path.posix.basename(folder);
    const packageName = daffDocsReadPackageJson(folder)?.name ?? library;

    const api = context.shared('api-docs', () => apiDocs());
    api.addLibrary({ folder, path: input.path, groups });
    api.addPipeline({
      name,
      basePath: folder,
      libsPath: path.posix.dirname(folder),
      scope: daffDocsPackageScope(packageName),
      include: [...ANGULAR_COMPONENTS_ENTRY_POINTS],
      apiPath: `${input.path}/api`,
      removeDuplicates: true,
      packageName: (id) => id === library ? packageName : `${packageName}/${id}`,
      breadcrumbs: () => folderBreadcrumbs(context.shared('breadcrumbs', breadcrumbs).titles(), input.path, input.path),
      pages: false,
      roles: daffDocsAngularApiRoles,
    });

    const examplesFolder = input.examples ?? `${input.source}-examples`;
    const exampleSections = daffDocsInputExists(path.join(root, examplesFolder))
      ? [{ collection: `${name}:examples`, base: examplesFolder, docs: name }]
      : [];
    const examplesPlugin = context.shared('examples', () => examples());
    exampleSections.forEach((exampleSection) => examplesPlugin.add(exampleSection));

    const docs: DaffDocsCollection = {
      name,
      base: input.source,
      // one glob, so that the READMEs are read in the order of their paths, whatever group they are in
      include: [groups.length === 1 ? `${groups[0].source}/README.md` : `{${groups.map((group) => group.source).join(',')}}/README.md`],
      // a `**` glob also matches the README at the base
      exclude: ['README.md', '**/node_modules/**'],
      transform: transformComponentDoc(
        { name, path: input.path },
        groups,
      ),
      fields: pageFields,
    };

    requireSources(input, context.root, 'component folders with a README.md', { include: docs.include, exclude: docs.exclude, cwd: input.source });

    const crumbs = context.shared('breadcrumbs', breadcrumbs);
    crumbs.addSource(name, input.path, input.title);
    (input.groups ?? []).filter((group) => group.path).forEach((group) => crumbs.addFolder(`${input.path}/${group.path}`, group.title));

    const installPlugin = context.shared('install', install);
    installPlugin.addPackages(context.root, [{
      folder: input.source,
      base: path.posix.dirname(input.source),
      name: library,
      packageJson: daffDocsReadPackageJson(folder),
    }]);

    return {
      collections: [docs, ...exampleCollections(exampleSections)],
      plugins: [
        api,
        context.shared('long-description', longDescription),
        crumbs,
        examplesPlugin,
        installPlugin,
      ],
      nav: {
        collections: [name],
        item: componentNavItem,
        roots: (input.groups ?? []).filter((group) => group.path).map((group) => staticNavRoot(group.path, group.title, input.path)),
      },
    };
  },
};
