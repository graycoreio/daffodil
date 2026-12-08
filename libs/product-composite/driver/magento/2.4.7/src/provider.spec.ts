import { TestBed } from '@angular/core/testing';

import {
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_FRAGMENTS,
  provideDaffProductMagentoDriver,
} from '@daffodil/product/driver/magento/2.4.7';

import {
  provideDaffProductCompositeMagentoDriver,
  withMagentoProductComposite,
} from './provider';

[
  { name: 'withMagentoProductComposite', providers: () => [provideDaffProductMagentoDriver(withMagentoProductComposite())]},
  { name: 'provideDaffProductCompositeMagentoDriver (deprecated)', providers: () => [provideDaffProductMagentoDriver(), provideDaffProductCompositeMagentoDriver()]},
].forEach(({ name, providers }) => {
  describe(`@daffodil/product-composite/driver/magento | ${name}`, () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: providers(),
      });
    });

    it('should add the composite product fragment to the product driver', () => {
      expect(TestBed.inject(DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_FRAGMENTS).length).toEqual(1);
    });
  });
});
