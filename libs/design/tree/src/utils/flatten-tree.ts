import { collect } from '@daffodil/core';

import { DaffTreeUi } from '../interfaces/tree-ui';

/**
 * A node of a tree after the {@link DaffTreeComponent} flattens it into a list for rendering.
 * It is the `node` that the tree passes to the `#daffTreeItemTpl` and `#daffTreeItemWithChildrenTpl` templates,
 * and that you bind to {@link DaffTreeItemDirective}.
 */
export interface DaffTreeFlatNode {
  /**
   * The ID of the node, prefixed with the IDs of its ancestors and the tree.
   */
  id: number | string;

  /**
   * The label displayed for the node.
   */
  title: string;

  /**
   * The URL of the node.
   */
  url: string;

  /**
   * The depth of the node in the tree. Top-level nodes have a level of `1`.
   */
  level: number;

  /**
   * Whether the node has children.
   */
  hasChildren: boolean;

  /**
   * The additional data of the node, from {@link DaffTreeData}.
   */
  data: unknown;

  /**
   * Whether the node is visible. A node is hidden when one of its ancestors is closed.
   */
  visible: boolean;

  /**
   * The node of the internal tree that this node was flattened from.
   *
   * @docs-private
   */
  _treeRef: DaffTreeUi<unknown>;
}

/**
 * Flatten a DaffTreeUi<unknown> into an array, removing elements from the array
 * below nodes in the tree that are not open.
 */
export const flattenTree = (daffUiTree: DaffTreeUi<unknown>, removeNodes: boolean = false): DaffTreeFlatNode[] =>  {
  const tree: DaffTreeFlatNode[] = [];
  if(!daffUiTree) {
    return [];
  }

  let items = [
    {
      ...daffUiTree,
      level: 0,
      data: undefined,
      open: true,
      _treeRef: daffUiTree,
    },
  ];


  while(items) {
    const el = items.pop();
    if(!el) {
      break;
    }

    items = [
      ...items,
      ...el.items.map((i) => ({
        ...i,
        level:
        el.level + 1,
        _treeRef: i,
      })).reverse(),
    ];

    const hasClosedAncestor = el._treeRef.parent
      ? collect(el._treeRef.parent, (node) => node.parent ? [node.parent] : [], el.level).reduce(
        (acc, parent) => acc || !parent.open,
        false,
      )
      : false;

    if(!removeNodes && el._treeRef.parent) {
      tree.push({
        id: el.id,
        title: el.title,
        level: el.level,
        url : el.url,
        visible: !hasClosedAncestor,
        hasChildren: el.items.length > 0,
        data: el.data,
        _treeRef: el._treeRef,
      });
    } else if(removeNodes && el._treeRef.parent?.open) {
      tree.push({
        id: el.id,
        title: el.title,
        level: el.level,
        url : el.url,
        visible: !hasClosedAncestor,
        hasChildren: el.items.length > 0,
        data: el.data,
        _treeRef: el._treeRef,
      });
    }
  }

  return tree;
};
