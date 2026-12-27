import { TestBed } from '@angular/core/testing';

import type { MagentoAvailablePaymentMethod } from '@daffodil/platform-types-magento/auto';

import { MagentoAvailablePaymentMethodFactory } from './available-payment-method.factory';

describe('@daffodil/cart/driver/magento/testing | MagentoAvailablePaymentMethodFactory', () => {
  let factory: MagentoAvailablePaymentMethodFactory;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MagentoAvailablePaymentMethodFactory],
    });

    factory = TestBed.inject(MagentoAvailablePaymentMethodFactory);
  });

  it('should be created', () => {
    expect(factory).toBeTruthy();
  });

  describe('create', () => {
    let result: MagentoAvailablePaymentMethod;

    beforeEach(() => {
      result = factory.create();
    });

    it('should return a AvailablePaymentMethod with all required fields defined', () => {
      expect(result.code).toBeDefined();
      expect(result.title).toBeDefined();
    });
  });
});
