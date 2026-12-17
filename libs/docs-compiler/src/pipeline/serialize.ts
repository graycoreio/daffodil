import type {
  DaffDoc,
  DaffDocType,
} from '../contract';
import type { DaffDocsRecord } from '../model/public_api';

/**
 * The fields that the compiler writes for every page: the fields of a `DaffDoc` that don't depend on the site.
 * `kind`, the section of the site that a page is in, comes from the collection's `fields`.
 */
export type DaffDocsPageFields = Pick<DaffDoc, 'id' | 'type' | 'path' | 'title' | 'breadcrumbs' | 'sourcePath' | 'contents' | 'tableOfContents'>;

/**
 * Returns what the compiler writes for a page: its id, type, path, title, breadcrumbs, source path, contents and table of contents.
 * The id of a page is its path.
 * This is what the compiler writes for a record unless its collection has its own `serialize`.
 *
 * @param fields returns the fields that the collection adds to the page. They can't replace the fields of the page.
 * @throws for a record without a path, since only pages are written with this serializer.
 */
export const daffDocsSerializeRecord = <Fields extends object = object>(
  record: DaffDocsRecord,
  fields?: (record: DaffDocsRecord) => Fields,
): Fields & DaffDocsPageFields => {
  if (!record.path) {
    throw new Error(`The record ${record.sourcePath ?? record.id} of ${record.collection} has an output path but no path.`);
  }
  return {
    ...<Fields>fields?.(record),
    id: record.path,
    // the record types of the markdown extractor and of the collections are page types
    type: <DaffDocType>record.type,
    path: record.path,
    title: record.title,
    breadcrumbs: record.breadcrumbs ?? [],
    sourcePath: record.sourcePath ?? '',
    contents: record.contents ?? '',
    tableOfContents: record.tableOfContents ?? [],
  };
};
