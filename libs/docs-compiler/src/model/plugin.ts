import type { DaffDocsContext } from './context';
import type {
  DaffDocsGraph,
  DaffDocsOutputFile,
  DaffDocsRecord,
  DaffDocsSourceFile,
} from './record';

/**
 * Turns one kind of source file into records.
 */
export interface DaffDocsExtractor {
  name: string;
  /**
   * Whether the extractor handles the file at this path.
   */
  test: (path: string) => boolean;
  extract: (file: DaffDocsSourceFile) => Array<DaffDocsRecord>;
}

/**
 * An image of a doc, as it is written to the page.
 */
export interface DaffDocsImage {
  /**
   * The URL that the site serves the image at.
   */
  src: string;
  /**
   * The size of the image in pixels, if it is known. A page with the size of its images does not shift when they load.
   */
  width?: number;
  height?: number;
}

/**
 * Resolves names and links that no record in the graph answers for.
 */
export interface DaffDocsResolver {
  /**
   * Returns the URL path of the page that documents a symbol.
   */
  symbol?: (name: string) => string | undefined;
  /**
   * Returns the URL path that a link target resolves to.
   *
   * @param source the file that has the link, with a leading slash: the record's source file,
   * or the TypeScript file of an API doc. `undefined` for a record without one.
   */
  link?: (href: string, from: DaffDocsRecord, source?: string) => string | undefined;
  /**
   * Returns the image that the source of an image in markdown resolves to.
   * Return `null` for an image that the resolver answers for but that is missing, which is reported as a dead link,
   * and `undefined` if the resolver does not answer for the image.
   *
   * @param source the file that has the image, as for `link`.
   */
  image?: (href: string, from: DaffDocsRecord, source?: string) => DaffDocsImage | null | undefined;
  /**
   * A value that changes when the resolver's answers change.
   * Rendered markdown is only cached between builds when every resolver has a key.
   */
  key?: () => string;
}

/**
 * Extends the compiler.
 *
 * Within a hook, plugins run in the order they are listed in the config.
 * Hooks return new values and never change their input.
 */
export interface DaffDocsPlugin {
  name: string;
  /**
   * Whether the compiler knows every file and folder that the plugin reads, so that a build can be skipped when none
   * of them changed. A config with a plugin that does not set it is built every time.
   *
   * Set it when the plugin reads nothing but the records, the files that `watch` returns,
   * and what it reads with `daffDocsReadInput`, `daffDocsInputExists` and `daffDocsReadInputFolder`.
   */
  cacheable?: boolean;
  /**
   * Runs before each build. Use it to load state that the other hooks need.
   */
  setup?: (context: DaffDocsContext) => void | Promise<void>;
  /**
   * Files outside the collections that should trigger a build when they change.
   */
  watch?: (context: DaffDocsContext) => Array<string>;
  /**
   * Extractors for more kinds of source file.
   * A plugin's extractors are tried before the built-in ones.
   */
  extractors?: Array<DaffDocsExtractor>;
  /**
   * Changes one record after it is extracted. Return `null` to drop the record.
   *
   * The result is cached with the source file, so it must only depend on the record.
   * Anything that reads other records belongs in `link`.
   */
  transform?: (record: DaffDocsRecord, context: DaffDocsContext) => DaffDocsRecord | null;
  /**
   * Returns records that are built from other records.
   * The new records go through `transform` and the link stage like any other record.
   */
  derive?: (records: ReadonlyArray<DaffDocsRecord>, context: DaffDocsContext) => Array<DaffDocsRecord>;
  resolve?: DaffDocsResolver;
  /**
   * Changes the graph after the built-in link step, which renders markdown.
   */
  link?: (graph: DaffDocsGraph, context: DaffDocsLinkContext) => DaffDocsGraph;
  /**
   * Returns extra files to write.
   */
  emit?: (graph: DaffDocsGraph, context: DaffDocsContext) => Array<DaffDocsOutputFile>;
}

/**
 * What a `link` hook can use besides the graph.
 */
export interface DaffDocsLinkContext extends DaffDocsContext {
  /**
   * Renders markdown with the same link and symbol resolution as a record's contents.
   */
  renderMarkdown: (markdown: string, from: DaffDocsRecord) => string;
  /**
   * Resolves a link to another doc, such as `/libs/cart/guides/drivers.md`, the way the links in a record's markdown are:
   * to the URL path of the page whose record has it as an alias, or else to what a plugin's `resolve.link` returns.
   * Returns `undefined` for a link that nothing resolves. The link has no anchor.
   *
   * @param source the file that has the link, when it is not the source file of `from`,
   * such as the TypeScript file of an API doc that a record embeds.
   */
  resolveLink: (href: string, from: DaffDocsRecord, source?: string) => string | undefined;
  /**
   * Reports a link that doesn't resolve to a doc, which the link stage then reports with the dead links of the markdown,
   * as the config's `deadLinks` says.
   *
   * @param source the file that has the link, such as `/libs/cart/src/facade.ts`.
   * @param href the link as it is written.
   */
  deadLink: (source: string, href: string) => void;
}
