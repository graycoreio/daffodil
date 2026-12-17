import type {
  DaffDocsExtractor,
  DaffDocsPlugin,
  DaffDocsRecord,
} from '../model/public_api';
import type { DaffDocsNavItem } from '../nav/nav-item';
import { daffDocsGenerateNavigationTrie } from '../nav/navigation-trie';
import {
  daffDocsSortTrie,
  DaffDocsTrieSortData,
} from '../nav/trie-sort';

/**
 * The type of the records that `index.json` files become.
 * They hold the order of the items in their folder.
 */
export const DAFF_DOCS_NAV_ORDER_TYPE = 'nav-order';

/**
 * The options of a navigation index.
 *
 * @typeParam T the type of the items, so that a config can write its own item shape.
 */
export interface DaffDocsNavIndexOptions<T extends DaffDocsNavItem = DaffDocsNavItem> {
  /**
   * The names of the collections whose records are listed.
   */
  collections: Array<string>;
  /**
   * The path of the index file, relative to the output folder.
   */
  output: string;
  /**
   * Maps a record to a nav item. Return `null` to leave the record out.
   * Defaults to the record's id, title and path.
   */
  item?: (record: DaffDocsRecord) => T | null;
  /**
   * Items that are inserted before the records' items.
   */
  roots?: Array<T>;
}

/**
 * Turns an `index.json` file into a record that holds the order of the items in its folder.
 * The record's id is the folder, `''` for a file at the collection's base.
 */
const extractor: DaffDocsExtractor = {
  name: 'nav-order',
  test: (path) => path.endsWith('/index.json'),
  extract: (file) => {
    const slash = file.relativePath.lastIndexOf('/');

    return [{
      collection: file.collection,
      type: DAFF_DOCS_NAV_ORDER_TYPE,
      id: slash < 0 ? '' : file.relativePath.slice(0, slash),
      title: '',
      sourcePath: file.path,
      relativePath: file.relativePath,
      order: JSON.parse(file.content),
    }];
  },
};

const defaultItem = (record: DaffDocsRecord): DaffDocsNavItem => ({
  id: record.id,
  title: record.title,
  path: record.path,
});

/**
 * Writes a navigation index for a set of collections.
 *
 * The records of the collections are inserted into a navigation trie in graph order.
 * Each `index.json` file in a collection lists the ids of the items in its folder, in the order they are shown.
 */
export const daffDocsNavIndex = <T extends DaffDocsNavItem = DaffDocsNavItem>(options: DaffDocsNavIndexOptions<T>): DaffDocsPlugin => ({
  name: 'nav-index',
  cacheable: true,
  extractors: [extractor],
  emit: (graph) => {
    const item: (record: DaffDocsRecord) => DaffDocsNavItem | null = options.item ?? defaultItem;
    const records = graph.records.filter((record) => options.collections.includes(record.collection));

    const sortData: DaffDocsTrieSortData = Object.fromEntries(records
      .filter((record) => record.type === DAFF_DOCS_NAV_ORDER_TYPE)
      .map((record) => [record.id, <Array<string>>record.order]));
    const items = records
      .filter((record) => record.type !== DAFF_DOCS_NAV_ORDER_TYPE)
      .map(item)
      .filter((navItem) => navItem !== null);

    const trie = daffDocsSortTrie(
      daffDocsGenerateNavigationTrie<DaffDocsNavItem>([...(options.roots ?? []), ...items], { id: '', title: '', path: '' }),
      sortData,
    );

    return [{
      path: options.output,
      content: JSON.stringify({ children: trie.children }, null, 2),
    }];
  },
});
