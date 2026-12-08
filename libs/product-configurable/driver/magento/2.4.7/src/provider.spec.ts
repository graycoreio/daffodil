import { TestBed } from '@angular/core/testing';

import {
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_FRAGMENTS,
  provideDaffProductMagentoDriver,
} from '@daffodil/product/driver/magento/2.4.7';

import {
  provideDaffProductConfigurableMagentoDriver,
  withMagentoProductConfigurable,
} from './provider';

[
  { name: 'withMagentoProductConfigurable', providers: () => [provideDaffProductMagentoDriver(withMagentoProductConfigurable())]},
  { name: 'provideDaffProductConfigurableMagentoDriver (deprecated)', providers: () => [provideDaffProductMagentoDriver(), provideDaffProductConfigurableMagentoDriver()]},
].forEach(({ name, providers }) => {
  describe(`@daffodil/product-configurable/driver/magento | ${name}`, () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: providers(),
      });
    });

    it('should add the configurable product fragment to the product driver', () => {
      expect(TestBed.inject(DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_FRAGMENTS).length).toEqual(1);
    });
  });
});
