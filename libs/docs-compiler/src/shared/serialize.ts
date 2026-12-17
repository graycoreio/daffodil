import type { DaffPackageGuideDoc } from '../builders/angular-components/contract';
import {
  type DaffArticleDoc,
  type DaffDocsSearchEntry,
  DaffDocType,
} from '../contract';
import {
  type DaffodilDocRecord,
  pageRecord,
} from './record';
import { daffDocsGetSearchEntryPath } from './search-entry-path';

/**
 * The fields that daff.io needs on a page besides the ones that the compiler writes:
 * the section of the site that the page is in, and for a component its long description and its API docs.
 * They are at the top level of the page, where daff.io reads them.
 */
export type DaffodilPageFields =
  | Pick<DaffArticleDoc, 'kind'>
  | Pick<DaffPackageGuideDoc, 'kind' | 'longDescription' | 'api' | 'examples'>;

/**
 * Returns the fields that daff.io adds to the page of a markdown doc.
 * A component page whose contents show the source of examples also embeds them.
 */
export const pageFields = (record: DaffodilDocRecord): DaffodilPageFields => {
  const page = pageRecord(record);
  if (page.type !== DaffDocType.COMPONENT) {
    return { kind: page.kind };
  }
  if (page.longDescription === undefined || page.api === undefined) {
    throw new Error(`The component doc ${page.sourcePath ?? page.id} has no long description or API docs.`);
  }
  return {
    kind: page.kind,
    longDescription: page.longDescription,
    api: page.api,
    ...page.examples ? { examples: page.examples } : {},
  };
};

/**
 * Returns what is written to the search index for a doc.
 * A component page lists the names of the symbols in its API tab, since they have no search entry of their own.
 */
export const searchIndexEntry = (record: DaffodilDocRecord): DaffDocsSearchEntry => {
  const page = pageRecord(record);
  const symbols = page.api ? Object.values(page.api).flat().map((doc) => doc.name) : undefined;

  return {
    id: page.path,
    kind: page.kind,
    title: page.title,
    contents: page.contents ?? '',
    package: page.package,
    ...symbols && { symbols },
  };
};

/**
 * Where the search index entry of a doc is written, relative to the output folder.
 */
export const searchIndexPath = (record: DaffodilDocRecord): string => {
  const page = pageRecord(record);

  return daffDocsGetSearchEntryPath(page.path);
};
