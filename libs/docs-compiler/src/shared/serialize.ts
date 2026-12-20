import type { DaffPackageGuideDoc } from '../builders/angular-components/contract';
import {
  type DaffDoc,
  type DaffDocsSearchEntry,
  DaffDocType,
} from '../contract';
import {
  type DaffodilDocRecord,
  pageRecord,
} from './record';
import { daffDocsGetSearchEntryPath } from './search-entry-path';

/**
 * The fields that daff.io needs on a page besides the ones that the compiler writes, at the top level of the page:
 * the install data of the packages that it shows, and, on a component page,
 * its long description, its API docs and the sources of the examples that it shows.
 */
export type DaffodilPageFields = Partial<Pick<DaffPackageGuideDoc, 'longDescription' | 'api' | 'exampleSources'> & Pick<DaffDoc, 'installs'>>;

/**
 * Returns the fields that daff.io adds to the page of a markdown doc.
 * A page whose contents have `install` elements embeds the install data of their packages.
 * A component page also has its long description and API docs, and embeds the sources of the examples that its contents show.
 */
export const pageFields = (record: DaffodilDocRecord): DaffodilPageFields => {
  const page = pageRecord(record);
  const installs = page.installs ? { installs: page.installs } : {};
  if (page.type !== DaffDocType.COMPONENT) {
    return installs;
  }
  if (page.longDescription === undefined || page.api === undefined) {
    throw new Error(`The component doc ${page.sourcePath ?? page.id} has no long description or API docs.`);
  }
  return {
    longDescription: page.longDescription,
    api: page.api,
    ...page.exampleSources ? { exampleSources: page.exampleSources } : {},
    ...installs,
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
