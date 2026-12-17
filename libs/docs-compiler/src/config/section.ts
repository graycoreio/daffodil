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
 * The keys of every section other than its builder.
 */
export interface DaffDocsSectionBase {
  /**
   * Where the section's docs are read from, relative to `root`.
   * A list of globs leaves out what a glob that starts with `!` matches.
   *
   * @example Every package but one
   * ```ts
   * source: ['packages/*', '!packages/internal'],
   * ```
   */
  source: string | Array<string>;
  /**
   * The URL path that the section is served at, such as `/guides`.
   * Its files are written to the same path in `outDir`.
   */
  path: string;
  /**
   * The label of the section's breadcrumb.
   * Defaults to the last segment of `path`, capitalized, such as `Guides` for `/guides`.
   */
  title?: string;
}

/**
 * A part of the docs that one builder writes.
 *
 * @typeParam Builder the type of its `builder`.
 */
export interface DaffDocsSection<Builder extends string | DaffDocsBuilder<any> = string | DaffDocsBuilder<any>> extends DaffDocsSectionBase {
  /**
   * The builder that reads the section's sources and writes its docs, or the module that default-exports it.
   * The built-ins are `@daffodil/docs-compiler/markdown`, `/packages`, `/typescript-api`, `/angular-api`,
   * `/daffodil-api` and `/angular-components`.
   * A name that starts with `.` is relative to the config file.
   */
  builder: Builder;
}

/**
 * A section of a docs config, with the options of its builder.
 * The sections of the built-in builders are typed by their `builder` name. Other sections can have any keys.
 */
export type DaffDocsSectionConfig =
  | (DaffDocsSection<'@daffodil/docs-compiler/markdown'> & DaffDocsMarkdownOptions)
  | (DaffDocsSection<'@daffodil/docs-compiler/packages'> & DaffDocsPackagesOptions)
  | (DaffDocsSection<'@daffodil/docs-compiler/typescript-api' | '@daffodil/docs-compiler/angular-api' | '@daffodil/docs-compiler/daffodil-api'> & DaffDocsApiOptions)
  | (DaffDocsSection<'@daffodil/docs-compiler/angular-components'> & DaffDocsAngularComponentsOptions)
  | (DaffDocsSection & Record<string, unknown>);

/**
 * A docs config made of sections.
 */
export interface DaffDocsSiteConfig {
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
   * The sections of the docs, each with its builder and the builder's options.
   */
  sections: Array<DaffDocsSectionConfig>;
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
  /**
   * Pages that the site renders itself, listed in the navigation index of a section.
   * The key is the path of the section whose navigation index lists them.
   * The `index.json` files of the section order them like its docs.
   *
   * @example The overview page of a component library
   * ```ts
   * appPages: {
   *   '/docs/design': [{ id: 'overview', title: 'Overview', path: '/docs/design' }],
   * },
   * ```
   */
  appPages?: Record<string, Array<DaffDocsAppPage>>;
}

/**
 * A page that the site renders itself, without a doc, that a navigation index lists.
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
 * What a builder can use when it sets up a section.
 */
export interface DaffDocsBuilderContext {
  /**
   * The absolute path of the root.
   */
  root: string;
  /**
   * The folder of the section's files, relative to the output folder, such as `docs/guides`.
   */
  outputFolder: string;
  /**
   * A name for the section that no other section of the build has, for the names of its collections.
   * It is the section's path, followed by `#2`, `#3` and so on for the later sections with the same path.
   */
  name: string;
  /**
   * Returns the value stored under a key, and creates it the first time.
   * Every section of a build gets the same value, so builders can share a plugin and its state.
   * The compiler adds a plugin that more than one section returns only once.
   */
  shared: <T>(key: string, create: () => T) => T;
}

/**
 * The navigation index of a section, which the compiler writes to `index.json` in the section's folder.
 * Sections with the same path share one index, which lists the items of all of them.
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
 * What a section adds to a build.
 */
export interface DaffDocsBuilderResult {
  /**
   * The collections of source files that the section reads.
   */
  collections?: Array<DaffDocsCollection<any>>;
  /**
   * The plugins that do the section's work.
   */
  plugins?: Array<DaffDocsPlugin>;
  /**
   * The section's navigation index. Left out, the section has none.
   */
  nav?: DaffDocsBuilderNav;
  /**
   * More routes that the section serves, like the pages that a plugin writes.
   * They are listed before the pages of the collections. Read after the build's setup.
   */
  routes?: () => Array<string>;
}

/**
 * Builds one kind of section, such as a folder of markdown pages.
 *
 * @typeParam Options the options that the builder adds to its sections.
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
   * Returns what the section adds to the build, from the section's keys and the context.
   */
  setup: (section: DaffDocsSection & Options, context: DaffDocsBuilderContext) => DaffDocsBuilderResult;
  /**
   * Never set. It carries the type of the files that the builder writes, its `Doc` type parameter.
   */
  readonly docs?: Doc;
}

/**
 * Types a docs config made of sections.
 * It keeps the builder of each section in the type of the config, so that {@link DaffDocsOf} can tell which docs it writes.
 */
export const defineDocsConfig = <const Config extends DaffDocsSiteConfig>(config: Config): Config => config;

/**
 * Types a builder.
 */
export const defineDocsBuilder = <Options extends object = object, Doc = unknown>(builder: DaffDocsBuilder<Options, Doc>): DaffDocsBuilder<Options, Doc> => builder;
