import { TestBed } from '@angular/core/testing';

import type { MagentoSelectedShippingMethod } from '@daffodil/platform-types-magento/auto';

import { MagentoSelectedShippingMethodFactory } from './selected-shipping-method.factory';

describe('@daffodil/cart/driver/magento/testing | MagentoSelectedShippingMethodFactory', () => {
  let factory: MagentoSelectedShippingMethodFactory;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MagentoSelectedShippingMethodFactory],
    });

    factory = TestBed.inject(MagentoSelectedShippingMethodFactory);
  });

  it('should be created', () => {
    expect(factory).toBeTruthy();
  });

  describe('create', () => {
    let result: MagentoSelectedShippingMethod;

    beforeEach(() => {
      result = factory.create();
    });

    it('should return a SelectedShippingMethod with all required fields defined', () => {
      expect(result.carrier_code).toBeDefined();
      expect(result.carrier_title).toBeDefined();
      expect(result.method_title).toBeDefined();
      expect(result.method_code).toBeDefined();
      expect(result.amount).toBeDefined();
    });
  });
});
