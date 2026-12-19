import type {
  DaffDocsDesignExamples,
  DaffPackageGuideDoc,
} from '../builders/angular-components/contract';
import type { DaffDocKind } from '../contract';
import type {
  DaffDocsRecord,
  DaffDocsTableOfContentsEntry,
} from '../model/public_api';

/**
 * Where a transform places the docs of a source.
 */
export interface DocsSource {
  /**
   * The name of the source, which no other source of the build has, such as `/docs/guides`.
   * It is the `name` of the builder's context.
   */
  name: string;
  /**
   * The URL path of the source's tree, such as `/docs/guides`.
   */
  path: string;
  /**
   * The kind of the source's pages, from its `kind` option. Left out, the pages have none.
   */
  kind?: DaffDocKind;
}

/**
 * The fields that Daffodil's transforms and plugins add to a record.
 */
export interface DaffodilDocRecord extends DaffDocsRecord {
  /**
   * The name of the source that the doc belongs to, the `name` of its builder's context.
   * The breadcrumbs plugin finds the path of the doc's tree by it, and only looks up parents in the same source.
   */
  sourceName?: string;
  /**
   * The doc kind, such as `GUIDE`, from the `kind` option of the doc's source.
   */
  kind?: DaffDocKind;
  /**
   * Whether the breadcrumbs of the doc list the docs above it in the same source, such as the overview of its package.
   */
  nestedBreadcrumbs?: boolean;
  /**
   * The name of the package that a package doc belongs to, such as `@daffodil/cart`.
   */
  package?: string;
  /**
   * The first line of a component README, as markdown.
   */
  longDescriptionMarkdown?: string;
  /**
   * The first line of a component README, rendered.
   */
  longDescription?: string;
  /**
   * The key of the component's package in the API handoff, such as `/docs/design:button`.
   */
  apiPackage?: string;
  /**
   * The API docs that the component's package exports, grouped by role.
   */
  api?: DaffPackageGuideDoc['api'];
  /**
   * The examples whose source the doc's contents show, by id.
   */
  examples?: DaffDocsDesignExamples;
}

/**
 * A markdown doc that its collection's transform has placed, so it has everything its page doc is written from.
 */
export interface DaffodilPageRecord extends DaffodilDocRecord {
  sourceName: string;
  path: string;
  tableOfContents: Array<DaffDocsTableOfContentsEntry>;
}

/**
 * Returns the record as a placed page record.
 * Throws for a record that has no page, since that is a bug in a transform.
 */
export const pageRecord = (record: DaffodilDocRecord): DaffodilPageRecord => {
  const { sourceName, path, tableOfContents } = record;
  if (sourceName === undefined || path === undefined || tableOfContents === undefined) {
    throw new Error(`The doc ${record.sourcePath ?? record.id} has no sourceName, path or table of contents.`);
  }
  return { ...record, sourceName, path, tableOfContents };
};
