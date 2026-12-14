import { TestBed } from '@angular/core/testing';

import {
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_PAGE_FRAGMENTS,
  provideDaffProductMagentoDriver,
} from '@daffodil/product/driver/magento/2.4.7';

import {
  provideDaffUpsellProductsMagentoDriver,
  withMagentoUpsellProducts,
} from './provider';

[
  { name: 'withMagentoUpsellProducts', providers: () => [provideDaffProductMagentoDriver(withMagentoUpsellProducts())]},
  { name: 'provideDaffUpsellProductsMagentoDriver (deprecated)', providers: () => [provideDaffProductMagentoDriver(), provideDaffUpsellProductsMagentoDriver()]},
].forEach(({ name, providers }) => {
  describe(`@daffodil/upsell-products/driver/magento | ${name}`, () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: providers(),
      });
    });

    it('should add the upsell products fragment to the product driver', () => {
      expect(TestBed.inject(DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_PAGE_FRAGMENTS).length).toEqual(1);
    });
  });
});
