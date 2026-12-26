import { TestBed } from '@angular/core/testing';
import { TestScheduler } from 'rxjs/testing';

import { DaffCart } from '@daffodil/cart';
import { DaffCartFactory } from '@daffodil/cart/testing';
import { DaffCheckoutOrderResult } from '@daffodil/checkout';

import { DaffCheckoutTestingOrderService } from './order.service';

describe('@daffodil/checkout/driver/testing | DaffCheckoutTestingOrderService', () => {
  let service: DaffCheckoutTestingOrderService;
  let cartFactory: DaffCartFactory;

  let mockCart: DaffCart;
  let mockCheckoutOrderResult: DaffCheckoutOrderResult;
  let cartId: DaffCart['id'];
  let testScheduler: TestScheduler;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DaffCheckoutTestingOrderService,
      ],
    });

    service = TestBed.inject(DaffCheckoutTestingOrderService);

    cartFactory = TestBed.inject(DaffCartFactory);

    mockCart = cartFactory.create();
    mockCheckoutOrderResult = {
      orderId: 'orderId',
      cartId: 'cartId',
    };
    cartId = mockCart.id;

    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('placeOrder | placing an order and getting an order result', () => {
    it('should return the order ID and not throw an error', () => {
      testScheduler.run(({ expectObservable }) => {
        expectObservable(service.placeOrder(cartId)).toBe('(a|)', { a: jasmine.objectContaining({
          id: jasmine.truthy(),
          orderId: jasmine.truthy(),
          cartId: jasmine.truthy(),
        }) });
      });
    });
  });
});
