import { TestBed } from '@angular/core/testing';

import type { MagentoAvailableShippingMethod } from '@daffodil/platform-types-magento/auto';

import { MagentoAvailableShippingMethodFactory } from './available-shipping-method.factory';

describe('@daffodil/cart/driver/magento/testing | MagentoAvailableShippingMethodFactory', () => {
  let factory: MagentoAvailableShippingMethodFactory;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MagentoAvailableShippingMethodFactory],
    });

    factory = TestBed.inject(MagentoAvailableShippingMethodFactory);
  });

  it('should be created', () => {
    expect(factory).toBeTruthy();
  });

  describe('create', () => {
    let result: MagentoAvailableShippingMethod;

    beforeEach(() => {
      result = factory.create();
    });

    it('should return a AvailableShippingMethod with all required fields defined', () => {
      expect(result.carrier_code).toBeDefined();
      expect(result.carrier_title).toBeDefined();
      expect(result.method_title).toBeDefined();
      expect(result.method_code).toBeDefined();
      expect(result.amount).toBeDefined();
    });
  });
});
