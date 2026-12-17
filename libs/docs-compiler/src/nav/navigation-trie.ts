import { daffDocsHumanize } from './humanize';
import type { DaffDocsNavItem } from './nav-item';
import { daffDocsSortedArrayInsert } from './sorted-array-insert';

/**
 * A navigation prefix trie built from a list of nav items,
 * where each item's id is a path to the item and path segments are separated by `/`.
 */
export class DaffDocsNavigationTrie<T extends DaffDocsNavItem = DaffDocsNavItem> {
  children: Array<DaffDocsNavigationTrie<T>> = [];

  get id(): T['id'] {
    return this._doc.id;
  }

  get path(): T['path'] {
    return this._doc.path;
  }

  set title(v: T['title']) {
    this._doc.title = v;
  }

  constructor(
    private _doc: T,
  ) {}

  /**
   * Nodes with children leave out their path.
   */
  toJSON(): T & { children: Array<DaffDocsNavigationTrie<T>> } {
    return {
      ...this._doc,
      children: this.children,
      path: this.children.length ? undefined : this._doc.path,
    };
  }

  /**
   * Inserts an item at the path given by `id`.
   *
   * This is recursive, so a very deep trie will overflow the stack.
   * Docs folders are not nested deep enough for that to happen.
   */
  insert(id: string = '', doc: T): void {
    // the last segment of the path
    if (id.indexOf('/') === -1) {
      this.appendWord(id, doc);
      return;
    }

    const keyArray = id.split('/');
    const key = <string>keyArray.shift();
    const newKey = keyArray.join('/');

    const child = this.appendBranch(key, doc);

    child.insert(newKey, doc);
  }

  /**
   * Appends a word node to the trie.
   *
   * Unlike a typical trie, a node is a word if it has no children.
   */
  appendWord(id: string, doc: T): void {
    const child = this.getExistingChild(id);

    // if no child exists, append the word
    if (!child) {
      this.appendChild(new DaffDocsNavigationTrie({
        ...doc,
        id,
      }));
      return;
    }

    // if a child exists but it isn't a word, the item becomes the child's overview
    if (child.children.length !== 0) {
      child.title = doc.title;
      child.appendChild(new DaffDocsNavigationTrie({
        ...doc,
        id: '',
        title: 'Overview',
      }));
      return;
    }

    // an item with this id was already inserted.
    // Throw so that items are never lost without notice.
    if (child.id) {
      throw new Error(
        'Error: attempted to insert a document with a duplicate path: ' + child.path,
      );
    }
  }

  /**
   * Appends a branch to the trie.
   *
   * If a word node already exists at the branch, the word moves into an overview child of the branch.
   */
  appendBranch(id: string, doc: T): DaffDocsNavigationTrie<T> {
    let child = this.getExistingChild(id);
    // if there isn't a child, append the branch
    if (!child) {
      child = new DaffDocsNavigationTrie({
        ...doc,
        id,
        // folders have no title of their own, so derive one from the folder name, e.g. `developer-tools` becomes `Developer tools`
        title: daffDocsHumanize(id),
      });
      this.appendChild(child);
    } else if (child && child.children.length === 0) {
      // if the child is a word node, move the word into an overview child
      const node = new DaffDocsNavigationTrie({
        ...doc,
        id: '',
        title: 'Overview',
        path: child.path,
      });
      child.appendChild(node);
    }
    return child;
  }

  /**
   * Inserts a child, keeping the children sorted by id.
   */
  appendChild(element: DaffDocsNavigationTrie<T>): void {
    daffDocsSortedArrayInsert(element, this.children, (a, b) => {
      if (a.id > b.id) {
        return 1;
      }
      if (a.id === b.id) {
        return 0;
      }
      if (a.id < b.id) {
        return -1;
      }
      return undefined;
    });
  }

  /**
   * Returns the child with the id, if there is one.
   */
  getExistingChild(id: string): DaffDocsNavigationTrie<T> | undefined {
    return this.children.find((child) => child.id === id);
  }
}

/**
 * Builds a navigation trie from nav items, inserted in order under the root.
 */
export const daffDocsGenerateNavigationTrie = <T extends DaffDocsNavItem = DaffDocsNavItem>(
  items: Array<T>,
  root: T,
): DaffDocsNavigationTrie<T> => {
  const tree = new DaffDocsNavigationTrie(root);
  for (const doc of items) {
    tree.insert(doc.id, doc);
  }
  return tree;
};
