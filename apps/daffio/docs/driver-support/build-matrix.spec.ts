import {
  describe,
  expect,
  it,
} from 'vitest';

import { buildDriverSupportMatrix } from './build-matrix';

describe('buildDriverSupportMatrix', () => {
  it('should list the configured platforms', () => {
    const matrix = buildDriverSupportMatrix({}, {
      platforms: [
        { id: 'magento', label: 'Magento', selected: true, driver: 'magento' },
        { id: 'mage-os', label: 'Mage-OS', selected: false, driver: 'magento' },
        { id: 'shopify', label: 'Shopify', selected: true, driver: 'shopify' },
      ],
      areas: [],
      fallbackArea: 'Other',
    });

    expect(matrix.platforms).toEqual([
      { id: 'magento', label: 'Magento', selected: true },
      { id: 'mage-os', label: 'Mage-OS', selected: false },
      { id: 'shopify', label: 'Shopify', selected: true },
    ]);
  });

  it('should map driver folders to platforms in area order', () => {
    const matrix = buildDriverSupportMatrix({
      category: ['magento', 'testing'],
      product: ['magento', 'shopify', 'in-memory'],
    }, {
      platforms: [
        { id: 'magento', label: 'Magento', selected: true, driver: 'magento' },
        { id: 'mage-os', label: 'Mage-OS', selected: false, driver: 'magento' },
        { id: 'shopify', label: 'Shopify', selected: true, driver: 'shopify' },
      ],
      areas: [
        { label: 'Catalog', packages: ['product', 'category']},
        { label: 'Cart', packages: ['cart']},
      ],
      fallbackArea: 'Other',
    });

    expect(matrix.areas).toEqual([
      {
        label: 'Catalog',
        packages: [
          { name: '@daffodil/product', path: '/docs/packages/product', platforms: ['magento', 'mage-os', 'shopify']},
          { name: '@daffodil/category', path: '/docs/packages/category', platforms: ['magento', 'mage-os']},
        ],
      },
    ]);
  });

  it('should leave out packages without a driver for a configured platform', () => {
    const matrix = buildDriverSupportMatrix({
      cart: ['in-memory', 'testing'],
      product: ['shopify'],
    }, {
      platforms: [
        { id: 'shopify', label: 'Shopify', selected: true, driver: 'shopify' },
      ],
      areas: [
        { label: 'Catalog', packages: ['product']},
        { label: 'Cart', packages: ['cart']},
      ],
      fallbackArea: 'Other',
    });

    expect(matrix.areas.map((area) => area.label)).toEqual(['Catalog']);
  });

  it('should put packages that no area lists in the fallback area', () => {
    const matrix = buildDriverSupportMatrix({
      wishlist: ['shopify'],
      product: ['shopify'],
    }, {
      platforms: [
        { id: 'shopify', label: 'Shopify', selected: true, driver: 'shopify' },
      ],
      areas: [
        { label: 'Catalog', packages: ['product']},
      ],
      fallbackArea: 'Other',
    });

    expect(matrix.areas[1]).toEqual({
      label: 'Other',
      packages: [{ name: '@daffodil/wishlist', path: '/docs/packages/wishlist', platforms: ['shopify']}],
    });
  });
});
