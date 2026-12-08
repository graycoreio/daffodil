import { TestBed } from '@angular/core/testing';

import {
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_PAGE_FRAGMENTS,
  provideDaffProductMagentoDriver,
} from '@daffodil/product/driver/magento/2.4.7';

import {
  provideDaffRelatedProductsMagentoDriver,
  withMagentoRelatedProducts,
} from './provider';

[
  { name: 'withMagentoRelatedProducts', providers: () => [provideDaffProductMagentoDriver(withMagentoRelatedProducts())]},
  { name: 'provideDaffRelatedProductsMagentoDriver (deprecated)', providers: () => [provideDaffProductMagentoDriver(), provideDaffRelatedProductsMagentoDriver()]},
].forEach(({ name, providers }) => {
  describe(`@daffodil/related-products/driver/magento | ${name}`, () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: providers(),
      });
    });

    it('should add the related products fragment to the product driver', () => {
      expect(TestBed.inject(DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_PAGE_FRAGMENTS).length).toEqual(1);
    });
  });
});
