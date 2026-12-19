import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  addBreadcrumbs,
  breadcrumbs,
} from './breadcrumbs';

describe('addBreadcrumbs', () => {
  it('should look up the parent of a nested doc in the same source', () => {
    const graph = addBreadcrumbs({
      records: [
        { collection: 'packages', type: 'article', id: 'cart', title: '@daffodil/cart', sourceName: 'packages', path: '/docs/packages/cart', nestedBreadcrumbs: true },
        { collection: 'design', type: 'article', id: 'cart', title: 'Design cart', sourceName: 'design', path: '/docs/design/cart', nestedBreadcrumbs: true },
        { collection: 'packages', type: 'article', id: 'cart/drivers', title: 'Drivers', sourceName: 'packages', path: '/docs/packages/cart/drivers', nestedBreadcrumbs: true },
      ],
    }, new Map([['packages', '/docs/packages'], ['design', '/docs/design']]), new Map());

    expect(graph.records[2].breadcrumbs).toEqual([
      { label: 'Docs', path: '/docs' },
      { label: 'Packages', path: '/docs/packages' },
      { label: '@daffodil/cart', path: '/docs/packages/cart' },
      { label: 'Drivers', path: '/docs/packages/cart/drivers' },
    ]);
  });

  it('should leave records without a page alone', () => {
    const graph = addBreadcrumbs({
      records: [
        { collection: 'guides', type: 'nav-order', id: '', title: '', order: ['intro']},
      ],
    }, new Map(), new Map());

    expect(graph.records[0]).toEqual({ collection: 'guides', type: 'nav-order', id: '', title: '', order: ['intro']});
  });
});

describe('breadcrumbs', () => {
  it('should label the folders of a tree with its title, and the folders that are added', () => {
    const plugin = breadcrumbs();
    plugin.addSource('/ui', '/ui', 'UI kit');
    plugin.addFolder('/ui/widgets', 'Widgets');

    const graph = plugin.link?.({
      records: [{ collection: '/ui', type: 'component', id: 'widgets/button', title: 'Button', sourceName: '/ui', path: '/ui/widgets/button' }],
    }, <any>{});

    expect(graph?.records[0].breadcrumbs).toEqual([
      { label: 'UI kit', path: '/ui' },
      { label: 'Widgets', path: '/ui/widgets' },
      { label: 'Button', path: '/ui/widgets/button' },
    ]);
  });
});
