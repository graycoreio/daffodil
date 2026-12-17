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
 * A part of the docs site, with its own URL path, navigation index and search index folder.
 */
export interface DocsSection {
  /**
   * The name of the section's search index folder, such as `guides`.
   */
  name: string;
  /**
   * The URL path of the section, such as `/docs/guides`.
   */
  path: string;
  /**
   * The kind of the section's pages, from the `kind` option of the section. Left out, the pages have none.
   */
  kind?: DaffDocKind;
}

/**
 * The fields that Daffodil's transforms and plugins add to a record.
 */
export interface DaffodilDocRecord extends DaffDocsRecord {
  /**
   * The name of the section that the doc belongs to.
   * Breadcrumbs only look up parents in the same section.
   */
  section?: string;
  /**
   * The doc kind, such as `GUIDE`, from the `kind` option of the doc's section.
   */
  kind?: DaffDocKind;
  /**
   * Whether the breadcrumbs of the doc list the docs above it in the same section, such as the overview of its package.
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
  section: string;
  path: string;
  tableOfContents: Array<DaffDocsTableOfContentsEntry>;
}

/**
 * Returns the record as a placed page record.
 * Throws for a record that has no page, since that is a bug in a transform.
 */
export const pageRecord = (record: DaffodilDocRecord): DaffodilPageRecord => {
  const { section, path, tableOfContents } = record;
  if (section === undefined || path === undefined || tableOfContents === undefined) {
    throw new Error(`The doc ${record.sourcePath ?? record.id} has no section, path or table of contents.`);
  }
  return { ...record, section, path, tableOfContents };
};
