import { TestBed } from '@angular/core/testing';

import type { MagentoSelectedPaymentMethod } from '@daffodil/platform-types-magento/auto';

import { MagentoSelectedPaymentMethodFactory } from './selected-payment-method.factory';

describe('@daffodil/cart/driver/magento/testing | MagentoSelectedPaymentMethodFactory', () => {
  let factory: MagentoSelectedPaymentMethodFactory;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MagentoSelectedPaymentMethodFactory],
    });

    factory = TestBed.inject(MagentoSelectedPaymentMethodFactory);
  });

  it('should be created', () => {
    expect(factory).toBeTruthy();
  });

  describe('create', () => {
    let result: MagentoSelectedPaymentMethod;

    beforeEach(() => {
      result = factory.create();
    });

    it('should return a SelectedPaymentMethod with all required fields defined', () => {
      expect(result.code).toBeDefined();
      expect(result.title).toBeDefined();
      expect(result.purchase_order_number).toBeDefined();
    });
  });
});
