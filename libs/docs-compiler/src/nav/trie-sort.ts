/**
 * The shape of a trie that {@link daffDocsSortTrie} can sort.
 */
export interface DaffDocsTrie {
  id: string;
  children: Array<DaffDocsTrie>;
}

/**
 * Defines the order of a trie's immediate children.
 * The key is the slash-separated path of the node, `''` for the root.
 */
export type DaffDocsTrieSortData = Record<DaffDocsTrie['id'], Array<DaffDocsTrie['id']>>;

/**
 * Sorts a trie top to bottom according to the sort data. Changes and returns the trie.
 * Throws if the sort data for a node does not list one of its children.
 */
export const daffDocsSortTrie = <T extends DaffDocsTrie>(trie: T, sortData: DaffDocsTrieSortData, parent = ''): T => {
  const path = parent && trie.id ? `${parent}/${trie.id}` : trie.id || parent;
  const sort = sortData[path];

  trie.children = trie.children
    .map((child) => child.children.length > 0 ? daffDocsSortTrie(child, sortData, path) : child);

  if (sort) {
    trie.children = trie.children
      .sort((a, b) => {
        const aIndex = sort.indexOf(a.id);
        const bIndex = sort.indexOf(b.id);

        if (aIndex < 0) {
          throw new Error(`Sort data does not contain a reference to ${a.id}`);
        }
        if (bIndex < 0) {
          throw new Error(`Sort data does not contain a reference to ${b.id}`);
        }

        return aIndex - bIndex;
      });
  }

  return trie;
};
