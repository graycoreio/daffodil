import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import {
  Observable,
  of,
  throwError,
} from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

import {
  DaffCart,
  DaffCartPaymentMethod,
  DaffCartOrderResult,
  DaffCartStorageService,
} from '@daffodil/cart';
import {
  DaffCartOrderServiceInterface,
  DaffCartDriverResolveService,
  DaffProductOutOfStockError,
} from '@daffodil/cart/driver';
import {
  DaffCartCreate,
  DaffCartStorageFailure,
} from '@daffodil/cart/state';
import {
  DaffCartFactory,
  DaffCartPaymentFactory,
} from '@daffodil/cart/testing';
import { DaffCheckoutOrderDriver } from '@daffodil/checkout/driver';
import { provideDaffCheckoutTestingOrderDriver } from '@daffodil/checkout/driver/testing';
import {
  DaffCheckoutPlaceOrder,
  DaffCheckoutPlaceOrderSuccess,
  DaffCheckoutPlaceOrderFailure,
  DaffCheckoutPlaceOrderFailureFromOutOfStockProduct,
} from '@daffodil/checkout/state';
import { DaffStorageServiceError } from '@daffodil/core';
import {
  DaffStateError,
  daffTransformErrorToStateError,
} from '@daffodil/core/state';

import { DaffCheckoutOrderEffects } from './order.effects';


describe('@daffodil/checkout/state | DaffCheckoutOrderEffects', () => {
  let actions$: Observable<any>;
  let effects: DaffCheckoutOrderEffects;
  let testScheduler: TestScheduler;

  let mockDaffCartPayment: DaffCartPaymentMethod;
  let mockCart: DaffCart;
  let orderId: string;

  let cartFactory: DaffCartFactory;
  let daffCartPaymentFactory: DaffCartPaymentFactory;

  let cartOrderDriver: DaffCartOrderServiceInterface;
  let daffCartStorageService: DaffCartStorageService;

  let driverPlaceOrderSpy: jasmine.Spy<DaffCartOrderServiceInterface['placeOrder']>;
  let getCartIdSpy: jasmine.Spy<DaffCartStorageService['getCartId']>;
  let getCartSpy: jasmine.SpyObj<DaffCartDriverResolveService>;

  const cartStorageFailureAction = new DaffCartStorageFailure([daffTransformErrorToStateError(new DaffStorageServiceError('An error occurred during storage.'))]);
  const throwStorageError = () => {
    throw new DaffStorageServiceError('An error occurred during storage.');
  };

  beforeEach(() => {
    getCartSpy = jasmine.createSpyObj('DaffCartDriverResolveService', ['getCartIdOrFail', 'getCartOrFail']);

    TestBed.configureTestingModule({
      providers: [
        provideDaffCheckoutTestingOrderDriver(),
        DaffCheckoutOrderEffects,
        provideMockActions(() => actions$),
        {
          provide: DaffCartDriverResolveService,
          useValue: getCartSpy,
        },
      ],
    });

    effects = TestBed.inject(DaffCheckoutOrderEffects);
    cartOrderDriver = TestBed.inject(DaffCheckoutOrderDriver);
    daffCartStorageService = TestBed.inject(DaffCartStorageService);
    cartFactory = TestBed.inject(DaffCartFactory);
    daffCartPaymentFactory = TestBed.inject(DaffCartPaymentFactory);

    mockCart = cartFactory.create();
    mockDaffCartPayment = daffCartPaymentFactory.create();
    orderId = 'id';

    driverPlaceOrderSpy = spyOn(cartOrderDriver, 'placeOrder');
    getCartIdSpy = spyOn(daffCartStorageService, 'getCartId');
    getCartIdSpy.and.returnValue(mockCart.id);
    getCartSpy.getCartIdOrFail.and.returnValue(of(mockCart.id));
    getCartSpy.getCartOrFail.and.returnValue(of({
      errors: [],
      response: mockCart,
    }));

    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('placeOrder$ | placing an order', () => {
    let expected: Action;
    const cartPlaceOrderAction = new DaffCheckoutPlaceOrder();

    describe('when the call to CartOrderService is successful', () => {
      beforeEach(() => {
        const response: DaffCartOrderResult = {
          orderId,
          cartId: mockCart.id,
        };
        const cartPlaceOrderSuccessAction = new DaffCheckoutPlaceOrderSuccess(response);

        driverPlaceOrderSpy.and.returnValue(of(response));
        expected = cartPlaceOrderSuccessAction;
      });

      it('should dispatch a CartPlaceOrderSuccess action', () => {
        testScheduler.run(({ hot, expectObservable }) => {
          actions$ = hot('--a', { a: cartPlaceOrderAction });
          expectObservable(effects.placeOrder$).toBe('--b', { b: expected });
        });
      });
    });

    describe('and the call to CartOrderService fails', () => {
      beforeEach(() => {
        const error: DaffStateError = { code: 'code', recoverable: false, message: 'Failed to place order' };
        const response = throwError(() => error);
        const cartPlaceOrderFailureAction = new DaffCheckoutPlaceOrderFailure([error]);

        driverPlaceOrderSpy.and.returnValue(response);
        expected = cartPlaceOrderFailureAction;
      });

      it('should dispatch a CartPlaceOrderFailure action', () => {
        testScheduler.run(({ hot, expectObservable }) => {
          actions$ = hot('--a', { a: cartPlaceOrderAction });
          expectObservable(effects.placeOrder$).toBe('--b', { b: expected });
        });
      });
    });

    describe('and the call to CartOrderService fails due to a product out of stock error', () => {
      let error: DaffStateError;

      beforeEach(() => {
        error = daffTransformErrorToStateError(new DaffProductOutOfStockError('Product out of stock'));
        const response = throwError(() => error);

        driverPlaceOrderSpy.and.returnValue(response);
      });

      it('should try to resolve the cart', () => {
        testScheduler.run(({ hot, expectObservable }) => {
          actions$ = hot('--a', { a: cartPlaceOrderAction });
          expectObservable(effects.placeOrder$).toBe('--b', { b: jasmine.anything() });
        });
        expect(getCartSpy.getCartOrFail).toHaveBeenCalledWith();
      });

      describe('when the resolve cart is successful', () => {
        beforeEach(() => {
          const failureFromOoSAction = new DaffCheckoutPlaceOrderFailureFromOutOfStockProduct([error], mockCart);

          getCartSpy.getCartOrFail.and.returnValue(of({
            errors: [],
            response: mockCart,
          }));
          expected = failureFromOoSAction;
        });

        it('should dispatch a DaffCheckoutPlaceOrderFailureFromOutOfStockProduct action', () => {
          testScheduler.run(({ hot, expectObservable }) => {
            actions$ = hot('--a', { a: cartPlaceOrderAction });
            expectObservable(effects.placeOrder$).toBe('--b', { b: expected });
          });
        });
      });

      describe('and the resolve cart driver call has errors', () => {
        beforeEach(() => {
          const cartResolveError: DaffStateError = { code: 'code', recoverable: false, message: 'Failed to get cart' };
          const cartPlaceOrderFailureAction = new DaffCheckoutPlaceOrderFailure([error, cartResolveError]);

          getCartSpy.getCartOrFail.and.returnValue(of({
            errors: [<any>cartResolveError],
            response: mockCart,
          }));
          expected = cartPlaceOrderFailureAction;
        });

        it('should dispatch a CartPlaceOrderFailure action', () => {
          testScheduler.run(({ hot, expectObservable }) => {
            actions$ = hot('--a', { a: cartPlaceOrderAction });
            expectObservable(effects.placeOrder$).toBe('--b', { b: expected });
          });
        });
      });

      describe('and the resolve cart fails', () => {
        beforeEach(() => {
          const cartResolveError: DaffStateError = { code: 'code', recoverable: false, message: 'Failed to get cart' };
          const response = throwError(() => cartResolveError);
          const cartPlaceOrderFailureAction = new DaffCheckoutPlaceOrderFailure([error, cartResolveError]);

          getCartSpy.getCartOrFail.and.returnValue(response);
          expected = cartPlaceOrderFailureAction;
        });

        it('should dispatch a CartPlaceOrderFailure action', () => {
          testScheduler.run(({ hot, expectObservable }) => {
            actions$ = hot('--a', { a: cartPlaceOrderAction });
            expectObservable(effects.placeOrder$).toBe('--b', { b: expected });
          });
        });
      });
    });

    describe('and the storage service throws an error', () => {
      beforeEach(() => {
        const cartResolveError = new DaffStorageServiceError('An error occurred during storage.');
        const response = throwError(() => cartResolveError);
        getCartSpy.getCartIdOrFail.and.returnValue(response);

        expected = cartStorageFailureAction;
      });

      it('should return a DaffCartStorageFailure', () => {
        testScheduler.run(({ hot, expectObservable }) => {
          actions$ = hot('--a', { a: cartPlaceOrderAction });
          expectObservable(effects.placeOrder$).toBe('--b', { b: expected });
        });
      });
    });
  });

  describe('resetCart$ | resetting the cart after a successful order', () => {
    let expected: Action;
    let cartOrderSuccessAction;

    beforeEach(() => {
      const cartCreateAction = new DaffCartCreate();
      const response: DaffCartOrderResult = {
        orderId: 'orderId',
        cartId: mockCart.id,
      };
      cartOrderSuccessAction = new DaffCheckoutPlaceOrderSuccess(response);
      expected = cartCreateAction;
    });

    it('should create a new cart', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        actions$ = hot('--a', { a: cartOrderSuccessAction });
        expectObservable(effects.resetCart$).toBe('--b', { b: expected });
      });
    });
  });
});
