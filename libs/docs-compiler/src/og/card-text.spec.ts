import {
  describe,
  expect,
  it,
} from 'vitest';

import { getOgImageCardText } from './card-text';

describe('getOgImageCardText', () => {
  it('should use the folders of a guide', () => {
    const card = getOgImageCardText({
      title: 'Drivers',
      path: '/docs/guides/essentials/drivers',
      breadcrumbs: [
        { label: 'Docs', path: '/docs' },
        { label: 'Guides', path: '/docs/guides' },
        { label: 'Drivers', path: '/docs/guides/essentials/drivers' },
      ],
    });

    expect(card.context).toEqual({ text: 'Guides / Essentials', isPackage: false });
  });

  it('should replace dashes in folder names with spaces', () => {
    const card = getOgImageCardText({
      title: 'Install',
      path: '/docs/design/getting-started/install',
      breadcrumbs: [
        { label: 'Docs', path: '/docs' },
        { label: 'Design', path: '/docs/design' },
        { label: 'Install', path: '/docs/design/getting-started/install' },
      ],
    });

    expect(card.context).toEqual({ text: 'Design / Getting started', isPackage: false });
  });

  it('should use the package name for a package guide', () => {
    const card = getOgImageCardText({
      title: 'Drivers',
      path: '/docs/packages/product/drivers',
      breadcrumbs: [
        { label: 'Docs', path: '/docs' },
        { label: 'Packages', path: '/docs/packages' },
        { label: '@daffodil/product', path: '/docs/packages/product' },
        { label: 'Drivers', path: '/docs/packages/product/drivers' },
      ],
    });

    expect(card.context).toEqual({ text: '@daffodil/product', isPackage: true });
  });

  it('should add the folders between a package and its guide', () => {
    const card = getOgImageCardText({
      title: 'Testing',
      path: '/docs/packages/external-router/drivers/testing',
      breadcrumbs: [
        { label: 'Docs', path: '/docs' },
        { label: 'Packages', path: '/docs/packages' },
        { label: '@daffodil/external-router', path: '/docs/packages/external-router' },
        { label: 'Testing', path: '/docs/packages/external-router/drivers/testing' },
      ],
    });

    expect(card.context).toEqual({ text: '@daffodil/external-router / drivers', isPackage: true });
  });

  it('should use only the package name for the overview of a package', () => {
    const card = getOgImageCardText({
      title: 'Overview',
      path: '/docs/packages/cart',
      breadcrumbs: [
        { label: 'Docs', path: '/docs' },
        { label: 'Packages', path: '/docs/packages' },
        { label: '@daffodil/cart', path: '/docs/packages/cart' },
      ],
    });

    expect(card.context).toEqual({ text: '@daffodil/cart', isPackage: true });
  });

  it('should keep the title of a doc', () => {
    const card = getOgImageCardText({
      title: 'Drivers',
      path: '/docs/packages/product/drivers',
      breadcrumbs: [
        { label: 'Docs', path: '/docs' },
        { label: 'Packages', path: '/docs/packages' },
        { label: '@daffodil/product', path: '/docs/packages/product' },
        { label: 'Drivers', path: '/docs/packages/product/drivers' },
      ],
    });

    expect(card.title).toEqual('Drivers');
  });

  it('should split the name of a subpackage into its package and the rest', () => {
    const card = getOgImageCardText({
      title: '@daffodil/order/driver/magento/2.4.1',
      path: '/docs/packages/order/driver/magento/2.4.1',
      breadcrumbs: [
        { label: 'Docs', path: '/docs' },
        { label: 'Packages', path: '/docs/packages' },
        { label: '@daffodil/order', path: '/docs/packages/order' },
        { label: 'driver/magento/2.4.1', path: '/docs/packages/order/driver/magento/2.4.1' },
      ],
    });

    expect(card).toEqual({
      title: 'driver/magento/2.4.1',
      context: { text: '@daffodil/order', isPackage: true },
    });
  });

  it('should use the folders of a doc that is titled after its package', () => {
    const card = getOgImageCardText({
      title: '@daffodil/storefront',
      path: '/docs/storefront/README',
      breadcrumbs: [
        { label: 'Docs', path: '/docs' },
        { label: '@daffodil/storefront', path: '/docs/storefront/README' },
      ],
    });

    expect(card).toEqual({
      title: '@daffodil/storefront',
      context: { text: 'Storefront', isPackage: false },
    });
  });
});
