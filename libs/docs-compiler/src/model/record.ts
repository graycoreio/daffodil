/**
 * An entry in a doc's table of contents.
 */
export interface DaffDocsTableOfContentsEntry {
  content: string;
  slug: string;
  lvl: number;
}

/**
 * A level in the navigation hierarchy above a doc.
 */
export interface DaffDocsBreadcrumb {
  label: string;
  path: string;
}

/**
 * One piece of documentation in the compiler's graph.
 * Extractors create records, and every later stage reads them.
 *
 * Records are plain data. Hooks return new records and never change the ones they receive.
 */
export interface DaffDocsRecord {
  /**
   * The name of the collection that the record belongs to.
   */
  collection: string;
  /**
   * How the record is rendered, for example `article`.
   */
  type: string;
  /**
   * Identifies the record inside its collection.
   * For a file, this is the path relative to the collection's base, without the extension.
   */
  id: string;
  title: string;
  /**
   * The URL path of the page, with a leading slash.
   * Records without a page leave this out.
   */
  path?: string;
  /**
   * Where the record is written, relative to the output folder.
   * Records without an output path aren't written.
   */
  outputPath?: string;
  /**
   * The path of the source file relative to the root, with a leading slash.
   * Derived records have no source file.
   */
  sourcePath?: string;
  /**
   * The path of the source file relative to the collection's base.
   */
  relativePath?: string;
  /**
   * The link targets that resolve to this record.
   * By default, this is the record's source path.
   */
  aliases?: Array<string>;
  /**
   * The title of the page for search engines and link previews, which the author wrote for readers who don't know the docs.
   * The markdown extractor sets this from the `title` in the front matter of a file.
   * It doesn't replace `title`, which navigation, breadcrumbs, and search still show.
   */
  metaTitle?: string;
  /**
   * A summary of the page in plain text, which the author wrote for its `description` meta tag.
   * The markdown extractor sets this from the `description` in the front matter of a file,
   * which is at most `DAFF_DOCS_META_DESCRIPTION_MAX_LENGTH` characters long.
   * A page without one is described by its first paragraph.
   */
  description?: string;
  /**
   * Markdown that the link stage renders into `contents`.
   */
  markdown?: string;
  /**
   * Rendered HTML. The link stage sets this from `markdown`.
   */
  contents?: string;
  tableOfContents?: Array<DaffDocsTableOfContentsEntry>;
  breadcrumbs?: Array<DaffDocsBreadcrumb>;
  /**
   * Any other data that plugins attach to the record.
   */
  [key: string]: unknown;
}

/**
 * A source file that an extractor turns into records.
 */
export interface DaffDocsSourceFile {
  /**
   * The name of the collection that matched the file.
   */
  collection: string;
  /**
   * The record type that the collection asks for.
   */
  type: string;
  /**
   * The path of the file relative to the root, with a leading slash.
   */
  path: string;
  /**
   * The path of the file relative to the collection's base.
   */
  relativePath: string;
  content: string;
}

/**
 * All records of a build.
 */
export interface DaffDocsGraph {
  records: ReadonlyArray<DaffDocsRecord>;
}

/**
 * A file that the emit stage writes.
 */
export interface DaffDocsOutputFile {
  /**
   * The path of the file relative to the output folder.
   */
  path: string;
  content: string;
}
