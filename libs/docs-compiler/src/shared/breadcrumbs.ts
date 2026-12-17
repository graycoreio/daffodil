import type { DaffDocsBreadcrumb } from '../model/public_api';
import { daffDocsCapitalize } from '../nav/capitalize';

/**
 * Returns the breadcrumbs of the folders above a doc.
 * Each folder of its section's path gets one, and then each folder below that path that holds the doc and has a title,
 * such as a group of an angular-components section.
 * A folder's label is the title that a section or a group gives it, or else its last segment, capitalized.
 *
 * @param titles the titles of folders, by URL path.
 * @param sectionPath the URL path of the doc's section.
 * @param docPath the URL path of the doc.
 */
export const folderBreadcrumbs = (titles: ReadonlyMap<string, string>, sectionPath: string, docPath: string): Array<DaffDocsBreadcrumb> => {
  const segments = sectionPath.split('/').filter(Boolean);
  return [
    ...segments.map((segment, i) => {
      const path = `/${segments.slice(0, i + 1).join('/')}`;
      return { label: titles.get(path) ?? daffDocsCapitalize(segment), path };
    }),
    ...Array.from(titles)
      .filter(([path]) => path.startsWith(`${sectionPath}/`) && docPath.startsWith(`${path}/`))
      .sort(([a], [b]) => a.length - b.length)
      .map(([path, label]) => ({ label, path })),
  ];
};

/**
 * What a breadcrumb needs to know about a doc.
 */
export interface BreadcrumbDoc {
  /**
   * The URL path of the doc, with a leading slash.
   */
  path: string;
  /**
   * Whether the breadcrumbs list the docs above the doc, which the lookup finds.
   */
  nested?: boolean;
  title: string;
}

/**
 * Returns the docs whose id is the one given.
 */
export type BreadcrumbParentLookup = (id: string) => ReadonlyArray<BreadcrumbDoc>;

/**
 * Leaves out the part of a label that the parent's label already says.
 */
const truncateLabel = (label: string, parent: string | undefined): string =>
  label.replace(`${parent}/`, '');

/**
 * Builds the breadcrumbs of a doc.
 *
 * The folders above the doc come first, from {@link folderBreadcrumbs}.
 * Nested docs, such as package docs, then get one for each parent doc, looked up by an id built from the remaining segments,
 * and with labels that leave out what the parent's label says.
 * Other docs get one for themselves.
 */
export const buildBreadcrumbs = (
  doc: BreadcrumbDoc,
  folders: ReadonlyArray<DaffDocsBreadcrumb>,
  lookup: BreadcrumbParentLookup,
): Array<DaffDocsBreadcrumb> => {
  const segments = doc.path.slice(1).split('/');
  const breadcrumbs = [...folders];

  if (doc.nested) {
    // the segments after the folders, without the doc's own
    const parents = segments
      .slice(breadcrumbs.length, segments.length - 1)
      .flatMap((_, i, ids) => lookup(ids.slice(0, i + 1).join('/')));
    breadcrumbs.push(
      ...parents.map((parent, i) => ({
        label: truncateLabel(parent.title, parents[i - 1]?.title),
        path: parent.path,
      })),
      {
        label: parents.length > 0 ? truncateLabel(doc.title, parents[parents.length - 1].title) : doc.title,
        path: doc.path,
      },
    );
  } else {
    breadcrumbs.push({
      label: doc.title,
      path: doc.path,
    });
  }

  return breadcrumbs;
};
