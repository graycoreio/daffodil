import { TestBed } from '@angular/core/testing';

import {
  DAFF_CART_MAGENTO_EXTRA_CART_FRAGMENTS,
  provideDaffCartMagentoDriver,
} from '@daffodil/cart/driver/magento/2.4.7';

import {
  provideDaffCartStoreCreditMagentoDriver,
  withMagentoCartStoreCredit,
} from './provider';

[
  { name: 'withMagentoCartStoreCredit', providers: () => [provideDaffCartMagentoDriver(withMagentoCartStoreCredit())]},
  { name: 'provideDaffCartStoreCreditMagentoDriver (deprecated)', providers: () => [provideDaffCartMagentoDriver(), provideDaffCartStoreCreditMagentoDriver()]},
].forEach(({ name, providers }) => {
  describe(`@daffodil/cart-store-credit/driver/magento | ${name}`, () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: providers(),
      });
    });

    it('should add the store credit fragment to the cart driver', () => {
      expect(TestBed.inject(DAFF_CART_MAGENTO_EXTRA_CART_FRAGMENTS).length).toEqual(1);
    });
  });
});
