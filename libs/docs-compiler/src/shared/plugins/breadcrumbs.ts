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
 * The breadcrumbs plugin, which every source that writes pages adds.
 */
export interface BreadcrumbsPlugin extends DaffDocsPlugin {
  /**
   * Adds a source, whose pages get the breadcrumbs of the folders of its tree's path.
   * Call it while the sources are set up.
   *
   * @param name the name of the source, which its docs have as their `sourceName`.
   * @param path the path of the source's tree.
   * @param title the label of the tree's own breadcrumb. Defaults to the last segment of the path, capitalized.
   */
  addSource: (name: string, path: string, title?: string) => void;
  /**
   * Adds a folder below the path of a tree, such as a group of an angular-components source,
   * whose breadcrumb the pages in it get.
   */
  addFolder: (path: string, title: string) => void;
  /**
   * The titles of the folders, by URL path.
   */
  titles: () => ReadonlyMap<string, string>;
}

/**
 * Adds breadcrumbs to every doc of the sources: the folders above it, see {@link folderBreadcrumbs}, then the doc.
 * A nested doc's breadcrumbs, such as a package doc's, look up its parents in the same source.
 */
export const addBreadcrumbs = (
  graph: DaffDocsGraph,
  sources: ReadonlyMap<string, string>,
  titles: ReadonlyMap<string, string>,
): DaffDocsGraph => {
  const docs = (<ReadonlyArray<DaffodilDocRecord>>graph.records).filter((record) => !!record.sourceName);
  const byId = docs.reduce((acc, record) => {
    const key = `${record.sourceName}:${record.id}`;
    acc.set(key, [...acc.get(key) ?? [], record]);
    return acc;
  }, new Map<string, Array<DaffodilDocRecord>>());

  return {
    records: graph.records.map((record: DaffodilDocRecord) => record.sourceName
      ? {
        ...record,
        breadcrumbs: buildBreadcrumbs(
          { path: <string>record.path, nested: record.nestedBreadcrumbs, title: record.title },
          folderBreadcrumbs(titles, sources.get(record.sourceName) ?? '', <string>record.path),
          (id) => (byId.get(`${record.sourceName}:${id}`) ?? []).map((parent) => ({ path: <string>parent.path, title: parent.title })),
        ),
      }
      : record),
  };
};

/**
 * Adds breadcrumbs to every doc of the sources that are added to it.
 */
export const breadcrumbs = (): BreadcrumbsPlugin => {
  const sources = new Map<string, string>();
  const titles = new Map<string, string>();
  const addTitle = (path: string, title: string | undefined) => {
    if (title !== undefined && !titles.has(path)) {
      titles.set(path, title);
    }
  };
  return {
    name: 'breadcrumbs',
    cacheable: true,
    addSource: (name, path, title) => {
      sources.set(name, path);
      addTitle(path, title);
    },
    addFolder: addTitle,
    titles: () => titles,
    link: (graph) => addBreadcrumbs(graph, sources, titles),
  };
};
