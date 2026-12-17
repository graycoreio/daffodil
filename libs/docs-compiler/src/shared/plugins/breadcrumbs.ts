import type {
  DaffDocsGraph,
  DaffDocsPlugin,
} from '../../model/public_api';
import {
  buildBreadcrumbs,
  folderBreadcrumbs,
} from '../breadcrumbs';
import type { DaffodilDocRecord } from '../record';

/**
 * The breadcrumbs plugin, which every section that writes pages adds.
 */
export interface BreadcrumbsPlugin extends DaffDocsPlugin {
  /**
   * Adds a section, whose pages get the breadcrumbs of the folders of its path.
   * Call it while the sections are set up.
   *
   * @param title the label of the section's own breadcrumb. Defaults to the last segment of the path, capitalized.
   */
  addSection: (name: string, path: string, title?: string) => void;
  /**
   * Adds a folder below the path of a section, such as a group of an angular-components section,
   * whose breadcrumb the pages in it get.
   */
  addFolder: (path: string, title: string) => void;
  /**
   * The titles of the folders, by URL path.
   */
  titles: () => ReadonlyMap<string, string>;
}

/**
 * Adds breadcrumbs to every doc of the sections: the folders above it, see {@link folderBreadcrumbs}, then the doc.
 * A nested doc's breadcrumbs, such as a package doc's, look up its parents in the same section.
 */
export const addBreadcrumbs = (
  graph: DaffDocsGraph,
  sections: ReadonlyMap<string, string>,
  titles: ReadonlyMap<string, string>,
): DaffDocsGraph => {
  const docs = (<ReadonlyArray<DaffodilDocRecord>>graph.records).filter((record) => !!record.section);
  const byId = docs.reduce((acc, record) => {
    const key = `${record.section}:${record.id}`;
    acc.set(key, [...acc.get(key) ?? [], record]);
    return acc;
  }, new Map<string, Array<DaffodilDocRecord>>());

  return {
    records: graph.records.map((record: DaffodilDocRecord) => record.section
      ? {
        ...record,
        breadcrumbs: buildBreadcrumbs(
          { path: <string>record.path, nested: record.nestedBreadcrumbs, title: record.title },
          folderBreadcrumbs(titles, sections.get(record.section) ?? '', <string>record.path),
          (id) => (byId.get(`${record.section}:${id}`) ?? []).map((parent) => ({ path: <string>parent.path, title: parent.title })),
        ),
      }
      : record),
  };
};

/**
 * Adds breadcrumbs to every doc of the sections that are added to it.
 */
export const breadcrumbs = (): BreadcrumbsPlugin => {
  const sections = new Map<string, string>();
  const titles = new Map<string, string>();
  const addTitle = (path: string, title: string | undefined) => {
    if (title !== undefined && !titles.has(path)) {
      titles.set(path, title);
    }
  };
  return {
    name: 'breadcrumbs',
    cacheable: true,
    addSection: (name, path, title) => {
      sections.set(name, path);
      addTitle(path, title);
    },
    addFolder: addTitle,
    titles: () => titles,
    link: (graph) => addBreadcrumbs(graph, sections, titles),
  };
};
