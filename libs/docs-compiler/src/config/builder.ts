import type { DaffDocsOf } from './docs-of';
import type { DaffDocsSourceBase } from './source';
import type {
  DaffDocsCollection,
  DaffDocsPlugin,
  DaffDocsRecord,
} from '../model/public_api';
import type { DaffDocsNavItem } from '../nav/nav-item';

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
  /**
   * Whether each top level item of the tree's index gets an index of its own, `<id>/index.json` in the tree's folder.
   * The tree's index then lists its top level items without their children, each with the path of its first page.
   * It is for a tree whose top level items are each browsed on their own, like the packages of a packages tree.
   * The whole index of a tree is split when one of its sources sets this.
   */
  split?: boolean;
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
 * Types a builder.
 */
export const defineDocsBuilder = <Options extends object = object, Doc = unknown>(builder: DaffDocsBuilder<Options, Doc>): DaffDocsBuilder<Options, Doc> => builder;
