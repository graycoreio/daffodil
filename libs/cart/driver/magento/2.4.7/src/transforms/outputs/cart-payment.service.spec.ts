import { TestBed } from '@angular/core/testing';

import { MagentoSelectedPaymentMethodFactory } from '@daffodil/cart/driver/magento/2.4.7/testing';

import { DaffMagentoCartPaymentTransformer } from './cart-payment.service';

describe('@daffodil/cart/driver/magento | Transformer | MagentoCartPayment', () => {
  let service: DaffMagentoCartPaymentTransformer;

  let magentoPaymentMethodFactory: MagentoSelectedPaymentMethodFactory;

  let mockMagentoPaymentMethod;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DaffMagentoCartPaymentTransformer,
      ],
    });

    service = TestBed.inject(DaffMagentoCartPaymentTransformer);

    magentoPaymentMethodFactory = TestBed.inject(MagentoSelectedPaymentMethodFactory);

    mockMagentoPaymentMethod = magentoPaymentMethodFactory.create();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('transform | transforming a cart payment method', () => {
    let transformedCartPayment;
    let method;

    beforeEach(() => {
      method = 'method';

      mockMagentoPaymentMethod.code = method;

      transformedCartPayment = service.transform(mockMagentoPaymentMethod);
    });

    it('should return an object with the correct values', () => {
      expect(transformedCartPayment.method).toEqual(method);
    });

    describe('when the argument is null', () => {
      beforeEach(() => {
        transformedCartPayment = service.transform(null);
      });

      it('should return null and not throw an error', () => {
        expect(transformedCartPayment).toBeNull();
      });
    });
  });
});
