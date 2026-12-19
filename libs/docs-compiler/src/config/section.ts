import type { DaffDocsOf } from './docs-of';
import type { DaffDocsAngularComponentsOptions } from '../builders/angular-components/builder';
import type { DaffDocsMarkdownOptions } from '../builders/markdown/builder';
import type { DaffDocsPackagesOptions } from '../builders/packages/builder';
import type {
  DaffDocsCollection,
  DaffDocsDeadLinkPolicy,
  DaffDocsPlugin,
  DaffDocsRecord,
} from '../model/public_api';
import type { DaffDocsNavItem } from '../nav/nav-item';
import type { DaffDocsOpenGraphOptions } from '../og/type';
import type { DaffDocsLinkBase } from '../plugins/link-bases';
import type { DaffDocsApiOptions } from '../shared/api/builder';

/**
 * The keys of every source, whatever its builder.
 */
export interface DaffDocsSourceBase {
  /**
   * Where the source's docs are read from, relative to `root`.
   * A list of globs leaves out what a glob that starts with `!` matches.
   *
   * @example Every package but one
   * ```ts
   * source: ['packages/*', '!packages/internal'],
   * ```
   */
  source: string | Array<string>;
}

/**
 * One builder's part of a tree: the builder and where it reads from.
 *
 * @typeParam Builder the type of its `builder`.
 */
export interface DaffDocsSource<Builder extends string | DaffDocsBuilder<any> = string | DaffDocsBuilder<any>> extends DaffDocsSourceBase {
  /**
   * The builder that reads the source and writes its docs.
   * A built-in builder is named by its module, such as `@daffodil/docs-compiler/markdown`.
   * A builder of your own is imported, or in a JavaScript or JSON config, named by its module.
   * A name that starts with `.` is relative to the config file.
   */
  builder: Builder;
}

/**
 * A source of a tree, with the options of its builder.
 * Create one with the function of its builder, such as {@link daffDocsMarkdown}, or {@link daffDocsSource} for a builder of your own,
 * which check its options and show their docs.
 * A source written out as an object gets its builder's name and the values of its options checked, but not unknown keys.
 */
export type DaffDocsSourceConfig =
  | (DaffDocsSource<'@daffodil/docs-compiler/markdown'> & DaffDocsMarkdownOptions)
  | (DaffDocsSource<'@daffodil/docs-compiler/packages'> & DaffDocsPackagesOptions)
  | (DaffDocsSource<'@daffodil/docs-compiler/typescript-api' | '@daffodil/docs-compiler/angular-api' | '@daffodil/docs-compiler/daffodil-api'> & DaffDocsApiOptions)
  | (DaffDocsSource<'@daffodil/docs-compiler/angular-components'> & DaffDocsAngularComponentsOptions)
  | DaffDocsSource<DaffDocsBuilder<any>>;

/**
 * The docs served at one URL path, with one navigation index, filled by one or more sources.
 * The docs of every source can link to the docs of any tree of the site.
 * Create one with {@link daffDocsTree}.
 *
 * @typeParam Source the type of its sources.
 */
export interface DaffDocsTree<Source extends DaffDocsSourceConfig = DaffDocsSourceConfig> {
  /**
   * The URL path that the tree is served at, such as `/docs/guides`.
   * Its files are written to the same path in `outDir`. No two trees or outputs can have the same path.
   */
  path: string;
  /**
   * The label of the tree's breadcrumb.
   * Defaults to the last segment of `path`, capitalized, such as `Guides` for `/guides`.
   */
  title?: string;
  /**
   * Pages that the site renders itself, without a doc, listed in the tree's navigation index.
   * The `index.json` files of the tree order them like its docs.
   *
   * @example The overview page of a component library
   * ```ts
   * pages: [{ id: 'overview', title: 'Overview', path: '/docs/design' }],
   * ```
   */
  pages?: Array<DaffDocsAppPage>;
  /**
   * What fills the tree. Their docs share its navigation index, in the order that its `index.json` files give.
   *
   * @example The guides and component pages of a component library
   * ```ts
   * sources: [
   *   daffDocsMarkdown({ source: 'libs/design/guides' }),
   *   daffDocsAngularComponents({ source: 'libs/design' }),
   * ],
   * ```
   */
  sources: Array<Source>;
}

/**
 * A source whose builder writes files that are not pages, such as a JSON file that a site reads, at a path of its own.
 * Create one with {@link daffDocsOutput}.
 *
 * @typeParam Source the type of its source.
 */
export type DaffDocsOutput<Source extends DaffDocsSourceConfig = DaffDocsSourceConfig> = Source & {
  /**
   * The URL path that the builder writes to, such as `/docs/driver-support.json`.
   * No two trees or outputs can have the same path.
   */
  path: string;
};

/**
 * A docs config made of trees.
 *
 * @typeParam Tree the type of its trees, which {@link DaffDocsOf} reads the builders from.
 * @typeParam Output the type of its outputs, likewise.
 */
export interface DaffDocsSiteConfig<
  Tree extends DaffDocsTree = DaffDocsTree,
  Output extends DaffDocsOutput = DaffDocsOutput,
> {
  /**
   * The folder that all other paths are relative to.
   * Defaults to the nearest folder above the config file that has an `nx.json` or a `.git`.
   */
  root?: string;
  /**
   * Where the docs are written, relative to `root`.
   */
  outDir: string;
  /**
   * The trees of the site. Each is served at its own path, with its own navigation index.
   */
  trees: Array<Tree>;
  /**
   * The sources whose builders write files that are not pages, each at its own path.
   */
  outputs?: Array<Output>;
  /**
   * What to do with a link that doesn't resolve to a doc. Defaults to `warn`.
   */
  deadLinks?: DaffDocsDeadLinkPolicy;
  /**
   * The sites that root-relative links in some source files point at, such as files copied from another site's docs.
   * A link that no doc resolves, in a file that a base's `files` glob matches,
   * goes to the `url` of the first such base.
   *
   * @example Generated files with links to another site
   * ```ts
   * linkBases: [{ files: 'src/generated/*.ts', url: 'https://example.com' }],
   * ```
   */
  linkBases?: Array<DaffDocsLinkBase>;
  /**
   * Renders an Open Graph image for the pages after the build. Left out, no images are rendered.
   */
  openGraph?: DaffDocsOpenGraphOptions;
  /**
   * The file that the URL path of every page is written to, relative to `outDir`.
   * Defaults to `docs/renderableRoutes.txt`.
   */
  routesFile?: string;
}

/**
 * A page that the site renders itself, without a doc, that the navigation index of a tree lists.
 */
export interface DaffDocsAppPage {
  /**
   * The id of the page in the navigation index, which `index.json` files order it by, such as `overview`.
   */
  id: string;
  /**
   * The title of the page in the navigation index.
   */
  title: string;
  /**
   * The URL path of the page, with a leading slash, such as `/docs/design`.
   */
  path: string;
}

/**
 * What a builder gets of a source: its keys without `builder`, and the path and title of its tree,
 * or the path of its output.
 */
export interface DaffDocsBuilderInput extends DaffDocsSourceBase {
  /**
   * The URL path of the source's tree or output.
   */
  path: string;
  /**
   * The title of the source's tree, if it has one.
   */
  title?: string;
}

/**
 * What a builder can use when it sets up a source.
 */
export interface DaffDocsBuilderContext {
  /**
   * The absolute path of the root.
   */
  root: string;
  /**
   * The folder of the source's files, relative to the output folder, such as `docs/guides`.
   * The sources of a tree share its folder.
   */
  outputFolder: string;
  /**
   * A name for the source that no other source of the build has, for the names of its collections.
   * It is the path of its tree or output, followed by `#2`, `#3` and so on for the later sources of the same tree.
   */
  name: string;
  /**
   * Returns the value stored under a key, and creates it the first time.
   * Every source of a build gets the same value, so builders can share a plugin and its state.
   * The compiler adds a plugin that more than one source returns only once.
   */
  shared: <T>(key: string, create: () => T) => T;
}

/**
 * What a source adds to the navigation index of its tree, which the compiler writes to `index.json` in the tree's folder.
 * The index lists the items of every source of the tree.
 */
export interface DaffDocsBuilderNav {
  /**
   * The collections whose records are listed.
   */
  collections: Array<string>;
  /**
   * Maps a record to a nav item. Return `null` to leave the record out.
   */
  item?: (record: DaffDocsRecord) => DaffDocsNavItem | null;
  /**
   * Items that are listed even when no record has their id.
   */
  roots?: Array<DaffDocsNavItem>;
}

/**
 * What a source adds to a build.
 */
export interface DaffDocsBuilderResult {
  /**
   * The collections of source files that the source reads.
   */
  collections?: Array<DaffDocsCollection<any>>;
  /**
   * The plugins that do the source's work.
   */
  plugins?: Array<DaffDocsPlugin>;
  /**
   * What the source adds to the navigation index of its tree. Left out, it adds nothing.
   * The sources of an output have no navigation index, so this is left out for them.
   */
  nav?: DaffDocsBuilderNav;
  /**
   * More routes that the source serves, like the pages that a plugin writes.
   * They are listed before the pages of the collections. Read after the build's setup.
   */
  routes?: () => Array<string>;
}

/**
 * Builds one kind of source, such as a folder of markdown pages.
 *
 * @typeParam Options the options that the builder adds to its sources.
 * @typeParam Doc the type of the files that the builder writes, for {@link DaffDocsOf}. Left out, they are unknown.
 */
export interface DaffDocsBuilder<Options extends object = object, Doc = unknown> {
  /**
   * The name of the builder, such as `markdown`.
   */
  name: string;
  /**
   * Whether the compiler knows every file and folder that `setup` reads, so that a build can be skipped when none
   * of them changed. A config with a builder that does not set it is built every time,
   * and so is a config with a plugin that does not set its own `cacheable`.
   *
   * Set it when `setup` reads files only with `daffDocsReadInput`, `daffDocsInputExists`, `daffDocsReadInputFolder`,
   * `daffDocsReadPackageJson` and `daffDocsPackageFolders`.
   */
  cacheable?: boolean;
  /**
   * Returns what the source adds to the build, from the source's keys and the context.
   */
  setup: (source: DaffDocsBuilderInput & Options, context: DaffDocsBuilderContext) => DaffDocsBuilderResult;
  /**
   * Never set. It carries the type of the files that the builder writes, its `Doc` type parameter.
   */
  readonly docs?: Doc;
}

/**
 * Types a docs config made of trees.
 * It keeps the builders of the sources in the type of the config, so that {@link DaffDocsOf} can tell which docs it writes.
 * Only the types of the trees and outputs are inferred, so every key written in the config shows its docs.
 */
export const defineDocsConfig = <Tree extends DaffDocsTree, Output extends DaffDocsOutput = never>(
  config: DaffDocsSiteConfig<Tree, Output>,
): DaffDocsSiteConfig<Tree, Output> => config;

/**
 * Creates a tree. Only the type of its sources is inferred, so the keys written in the tree show their docs.
 */
export const daffDocsTree = <Source extends DaffDocsSourceConfig>(tree: DaffDocsTree<Source>): DaffDocsTree<Source> => tree;

/**
 * Creates an output from a source, at the path that its builder writes to.
 */
export const daffDocsOutput = <Source extends DaffDocsSourceConfig>(path: string, source: Source): DaffDocsOutput<Source> => ({ ...source, path });

/**
 * Creates a source with a builder of your own, whose options are checked against the builder's.
 */
export const daffDocsSource = <Options extends object, Doc>(
  builder: DaffDocsBuilder<Options, Doc>,
  options: DaffDocsSourceBase & Options,
): DaffDocsSource<DaffDocsBuilder<Options, Doc>> & Options => ({ ...options, builder });

/**
 * Creates a source of markdown pages, such as `docs/guides`, with the `@daffodil/docs-compiler/markdown` builder.
 */
export const daffDocsMarkdown = (options: DaffDocsSourceBase & DaffDocsMarkdownOptions): DaffDocsSource<'@daffodil/docs-compiler/markdown'> & DaffDocsMarkdownOptions =>
  ({ ...options, builder: '@daffodil/docs-compiler/markdown' });

/**
 * Creates a source of the README and `guides/` folder of each package, with the `@daffodil/docs-compiler/packages` builder.
 */
export const daffDocsPackages = (options: DaffDocsSourceBase & DaffDocsPackagesOptions): DaffDocsSource<'@daffodil/docs-compiler/packages'> & DaffDocsPackagesOptions =>
  ({ ...options, builder: '@daffodil/docs-compiler/packages' });

/**
 * Creates a source of the API docs of TypeScript packages, with the `@daffodil/docs-compiler/typescript-api` builder.
 */
export const daffDocsTypeScriptApi = (options: DaffDocsSourceBase & DaffDocsApiOptions): DaffDocsSource<'@daffodil/docs-compiler/typescript-api'> & DaffDocsApiOptions =>
  ({ ...options, builder: '@daffodil/docs-compiler/typescript-api' });

/**
 * Creates a source of the API docs of Angular packages, with the `@daffodil/docs-compiler/angular-api` builder.
 */
export const daffDocsAngularApi = (options: DaffDocsSourceBase & DaffDocsApiOptions): DaffDocsSource<'@daffodil/docs-compiler/angular-api'> & DaffDocsApiOptions =>
  ({ ...options, builder: '@daffodil/docs-compiler/angular-api' });

/**
 * Creates a source of the API docs of Daffodil packages, with the `@daffodil/docs-compiler/daffodil-api` builder.
 */
export const daffDocsDaffodilApi = (options: DaffDocsSourceBase & DaffDocsApiOptions): DaffDocsSource<'@daffodil/docs-compiler/daffodil-api'> & DaffDocsApiOptions =>
  ({ ...options, builder: '@daffodil/docs-compiler/daffodil-api' });

/**
 * Creates a source of one page per component README of an Angular component library,
 * with the `@daffodil/docs-compiler/angular-components` builder.
 */
export const daffDocsAngularComponents = (
  options: DaffDocsSourceBase & DaffDocsAngularComponentsOptions,
): DaffDocsSource<'@daffodil/docs-compiler/angular-components'> & DaffDocsAngularComponentsOptions =>
  ({ ...options, builder: '@daffodil/docs-compiler/angular-components' });

/**
 * Types a builder.
 */
export const defineDocsBuilder = <Options extends object = object, Doc = unknown>(builder: DaffDocsBuilder<Options, Doc>): DaffDocsBuilder<Options, Doc> => builder;
