import type { DaffDocsContext } from './context';
import type { DaffDocsPlugin } from './plugin';
import type { DaffDocsRecord } from './record';
import type { DaffDocsOpenGraphOptions } from '../og/type';

/**
 * A set of source files that are documented the same way.
 *
 * @typeParam Fields the fields that the collection adds to its pages.
 */
export interface DaffDocsCollection<Fields extends object = object> {
  name: string;
  /**
   * The folder that `include` is relative to. It is relative to the root.
   */
  base: string;
  /**
   * Globs of the files in the collection, relative to `base`.
   * Files are read in the order of the globs, and alphabetically within a glob.
   */
  include: Array<string>;
  exclude?: Array<string>;
  /**
   * The type of the collection's records. Defaults to `article`.
   */
  type?: string;
  /**
   * Changes each record of the collection before the plugins' `transform` hooks.
   * Return `null` to drop the record. It has the same rules as a plugin's `transform`.
   */
  transform?: (record: DaffDocsRecord, context: DaffDocsContext) => DaffDocsRecord | null;
  /**
   * Returns fields that a site needs on its pages, such as the section of the site that a page is in.
   * The default serializer writes them next to the fields of the page, which they can't replace.
   */
  fields?: (record: DaffDocsRecord) => Fields;
  /**
   * Returns what is written for a record. Defaults to {@link daffDocsSerializeRecord}, with the collection's `fields`.
   * Only use it for records that are not pages.
   */
  serialize?: (record: DaffDocsRecord) => unknown;
}

/**
 * What to do with a link that doesn't resolve to a doc.
 */
export type DaffDocsDeadLinkPolicy = 'error' | 'warn' | 'ignore';

/**
 * What the compiler runs: the collections and plugins that the builders of every section returned.
 * {@link daffDocsLoadConfig} makes it from a docs config. A site writes sections, and not this.
 */
export interface DaffDocsConfig {
  /**
   * The folder that all other paths are relative to. Defaults to the working directory.
   */
  root?: string;
  /**
   * Where the docs are written, relative to the root.
   */
  outDir: string;
  collections: Array<DaffDocsCollection>;
  plugins?: Array<DaffDocsPlugin>;
  /**
   * Defaults to `error`.
   */
  deadLinks?: DaffDocsDeadLinkPolicy;
  /**
   * The file that the routes plugin writes the routes to, relative to `outDir`.
   * A config that was loaded always has one, so that the tools that prerender the pages can find it.
   */
  routesFile?: string;
  /**
   * Renders an Open Graph image for the pages after the build. Left out, no images are rendered.
   * The `build` command of the CLI renders them; {@link daffDocsCreateCompiler} does not.
   */
  openGraph?: DaffDocsOpenGraphOptions;
}
