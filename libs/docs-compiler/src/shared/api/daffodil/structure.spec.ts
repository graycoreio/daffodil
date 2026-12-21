import {
  describe,
  expect,
  it,
} from 'vitest';

import type { ApiDoc } from './config';
import {
  addPackage,
  addSubpackageExports,
} from './structure';

describe('addSubpackageExports', () => {
  it('should add the direct subpackages of a package to its exports, in order, and make it their parent', () => {
    const facade: ApiDoc = { id: 'cart/state/DaffCartFacade', docType: 'class', name: 'DaffCartFacade' };
    const cart: ApiDoc = { id: 'cart', docType: 'package', name: 'cart', exports: []};
    const cartTesting: ApiDoc = { id: 'cart/testing', docType: 'package', name: 'cart/testing', exports: []};
    const cartState: ApiDoc = { id: 'cart/state', docType: 'package', name: 'cart/state', exports: [facade]};
    const cartStateTesting: ApiDoc = { id: 'cart/state/testing', docType: 'package', name: 'cart/state/testing', exports: []};
    const cartStore: ApiDoc = { id: 'cart-store', docType: 'package', name: 'cart-store', exports: []};

    addSubpackageExports([cartTesting, cart, cartState, facade, cartStateTesting, cartStore]);

    expect(cart.exports).toEqual([cartTesting, cartState]);
    expect(cartState.exports).toEqual([facade, cartStateTesting]);
    expect(cartStore.exports).toEqual([]);
    expect(cart.parent).toBeUndefined();
    expect(cartState.parent).toBe(cart);
    expect(facade.parent).toBe(cartState);
    expect(cartStateTesting.parent).toBe(cartState);
  });

  it('should add a subpackage to the nearest package above it when its folder is not a package', () => {
    const driver: ApiDoc = { id: 'driver', docType: 'package', name: 'driver', exports: []};
    const driverTesting: ApiDoc = { id: 'driver/testing', docType: 'package', name: 'driver/testing', exports: []};
    const magento: ApiDoc = { id: 'driver/magento/2.4.7', docType: 'package', name: 'driver/magento/2.4.7', exports: []};
    const magentoTesting: ApiDoc = { id: 'driver/magento/2.4.7/testing', docType: 'package', name: 'driver/magento/2.4.7/testing', exports: []};

    addSubpackageExports([driver, driverTesting, magento, magentoTesting]);

    expect(driver.exports).toEqual([driverTesting, magento]);
    expect(magento.exports).toEqual([magentoTesting]);
    expect(magento.parent).toBe(driver);
    expect(magentoTesting.parent).toBe(magento);
  });
});

describe('addPackage', () => {
  it('should give each export the name of the package whose exports it is in', () => {
    const facade: ApiDoc = { id: 'cart/state/DaffCartFacade', docType: 'class', name: 'DaffCartFacade' };
    const cart: ApiDoc = { id: 'cart', docType: 'package', name: 'acme-cart', exports: []};
    const state: ApiDoc = { id: 'cart/state', docType: 'package', name: 'acme-cart/state', exports: [facade]};

    addSubpackageExports([cart, state, facade]);
    addPackage([cart, state, facade]);

    expect(facade.package).toEqual('acme-cart/state');
  });
});
