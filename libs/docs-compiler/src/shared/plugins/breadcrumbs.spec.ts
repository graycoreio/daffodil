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
  it('should look up the parent of a nested doc in the same section', () => {
    const graph = addBreadcrumbs({
      records: [
        { collection: 'packages', type: 'article', id: 'cart', title: '@daffodil/cart', section: 'packages', path: '/docs/packages/cart', nestedBreadcrumbs: true },
        { collection: 'design', type: 'article', id: 'cart', title: 'Design cart', section: 'design', path: '/docs/design/cart', nestedBreadcrumbs: true },
        { collection: 'packages', type: 'article', id: 'cart/drivers', title: 'Drivers', section: 'packages', path: '/docs/packages/cart/drivers', nestedBreadcrumbs: true },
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
  it('should label the folders of a section with its title, and the folders that are added', () => {
    const plugin = breadcrumbs();
    plugin.addSection('/ui', '/ui', 'UI kit');
    plugin.addFolder('/ui/widgets', 'Widgets');

    const graph = plugin.link?.({
      records: [{ collection: '/ui', type: 'component', id: 'widgets/button', title: 'Button', section: '/ui', path: '/ui/widgets/button' }],
    }, <any>{});

    expect(graph?.records[0].breadcrumbs).toEqual([
      { label: 'UI kit', path: '/ui' },
      { label: 'Widgets', path: '/ui/widgets' },
      { label: 'Button', path: '/ui/widgets/button' },
    ]);
  });
});
