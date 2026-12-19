import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  buildBreadcrumbs,
  folderBreadcrumbs,
} from './breadcrumbs';

describe('folderBreadcrumbs', () => {
  it('should label each folder of the path of the tree with its capitalized segment', () => {
    expect(folderBreadcrumbs(new Map(), '/docs/guides', '/docs/guides/essentials/drivers')).toEqual([
      { label: 'Docs', path: '/docs' },
      { label: 'Guides', path: '/docs/guides' },
    ]);
  });

  it('should label a folder with the title that a tree gives it', () => {
    expect(folderBreadcrumbs(new Map([['/docs/api', 'API']]), '/docs/api', '/docs/api/cart/DaffCart')).toEqual([
      { label: 'Docs', path: '/docs' },
      { label: 'API', path: '/docs/api' },
    ]);
  });

  it('should add the folders below the path of the tree that hold the doc and have a title', () => {
    const titles = new Map([
      ['/docs/design/components', 'Components'],
      ['/docs/design/behaviors', 'Behaviors'],
    ]);

    expect(folderBreadcrumbs(titles, '/docs/design', '/docs/design/components/button')).toEqual([
      { label: 'Docs', path: '/docs' },
      { label: 'Design', path: '/docs/design' },
      { label: 'Components', path: '/docs/design/components' },
    ]);
  });
});

describe('buildBreadcrumbs', () => {
  it('should give a doc the breadcrumbs of its folders and one for itself', () => {
    const breadcrumbs = buildBreadcrumbs(
      { path: '/handbook/setup/install', title: 'Install' },
      [{ label: 'Handbook', path: '/handbook' }],
      () => [],
    );

    expect(breadcrumbs).toEqual([
      { label: 'Handbook', path: '/handbook' },
      { label: 'Install', path: '/handbook/setup/install' },
    ]);
  });

  it('should give a nested doc a breadcrumb for its parent', () => {
    const lookup = (id: string) => id === 'cart' ? [{ path: '/docs/packages/cart', title: '@daffodil/cart' }] : [];

    const breadcrumbs = buildBreadcrumbs(
      { path: '/docs/packages/cart/drivers', nested: true, title: 'Drivers' },
      [{ label: 'Docs', path: '/docs' }, { label: 'Packages', path: '/docs/packages' }],
      lookup,
    );

    expect(breadcrumbs).toEqual([
      { label: 'Docs', path: '/docs' },
      { label: 'Packages', path: '/docs/packages' },
      { label: '@daffodil/cart', path: '/docs/packages/cart' },
      { label: 'Drivers', path: '/docs/packages/cart/drivers' },
    ]);
  });

  it('should leave out of a nested label what the parent label says', () => {
    const lookup = (id: string) => id === 'order' ? [{ path: '/docs/packages/order', title: '@daffodil/order' }] : [];

    const breadcrumbs = buildBreadcrumbs(
      { path: '/docs/packages/order/driver/magento/2.4.0', nested: true, title: '@daffodil/order/driver/magento/2.4.0' },
      [{ label: 'Docs', path: '/docs' }, { label: 'Packages', path: '/docs/packages' }],
      lookup,
    );

    expect(breadcrumbs.slice(2)).toEqual([
      { label: '@daffodil/order', path: '/docs/packages/order' },
      { label: 'driver/magento/2.4.0', path: '/docs/packages/order/driver/magento/2.4.0' },
    ]);
  });

  it('should not look up a parent of a nested doc with no segments left', () => {
    const breadcrumbs = buildBreadcrumbs(
      { path: '/docs/design/README', nested: true, title: '@daffodil/design' },
      [{ label: 'Docs', path: '/docs' }, { label: 'Design', path: '/docs/design' }],
      () => [],
    );

    expect(breadcrumbs).toEqual([
      { label: 'Docs', path: '/docs' },
      { label: 'Design', path: '/docs/design' },
      { label: '@daffodil/design', path: '/docs/design/README' },
    ]);
  });
});
