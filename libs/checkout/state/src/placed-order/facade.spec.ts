import { TestBed } from '@angular/core/testing';
import {
  StoreModule,
  combineReducers,
  Store,
} from '@ngrx/store';
import { TestScheduler } from 'rxjs/testing';

import {
  DaffCartPlaceOrderSuccess,
  daffCartReducers,
  DAFF_CART_STORE_FEATURE_KEY,
} from '@daffodil/cart/state';
import { DaffCheckoutStateRootSlice } from '@daffodil/checkout/state';
import { DaffOrder } from '@daffodil/order';
import {
  DaffOrderLoadSuccess,
  daffOrderReducers,
  DAFF_ORDER_STORE_FEATURE_KEY,
} from '@daffodil/order/state';
import { DaffOrderFactory } from '@daffodil/order/testing';

import { DaffCheckoutPlacedOrderFacade } from './facade';

describe('@daffodil/checkout/state | DaffCheckoutPlacedOrderFacade', () => {
  let store: Store<DaffCheckoutStateRootSlice>;
  let facade: DaffCheckoutPlacedOrderFacade;
  let orderFactory: DaffOrderFactory;
  let testScheduler: TestScheduler;

  let mockOrder: DaffOrder;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({
          [DAFF_ORDER_STORE_FEATURE_KEY]: combineReducers(daffOrderReducers),
          [DAFF_CART_STORE_FEATURE_KEY]: combineReducers(daffCartReducers),
        }),
      ],
      providers: [
        DaffCheckoutPlacedOrderFacade,
      ],
    });

    store = TestBed.inject(Store);
    facade = TestBed.inject(DaffCheckoutPlacedOrderFacade);
    orderFactory = TestBed.inject(DaffOrderFactory);

    mockOrder = orderFactory.create();

    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should be able to dispatch an action to the store', () => {
    spyOn(store, 'dispatch');
    const action = { type: 'SOME_TYPE' };

    facade.dispatch(action);
    expect(<any>store.dispatch).toHaveBeenCalledWith(action);
    expect(store.dispatch).toHaveBeenCalledTimes(1);
  });

  describe('placedOrder$', () => {
    it('should initially be null', () => {
      testScheduler.run(({ expectObservable }) => {
        expectObservable(facade.placedOrder$).toBe('a', { a: null });
      });
    });

    it('should contain the order upon a successful place order and order load', () => {
      store.dispatch(new DaffCartPlaceOrderSuccess({ orderId: mockOrder.id, cartId: 'cartId' }));
      store.dispatch(new DaffOrderLoadSuccess(mockOrder));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(facade.placedOrder$).toBe('a', { a: mockOrder });
      });
    });
  });

  describe('hasPlacedOrder$', () => {
    it('should initially be false', () => {
      testScheduler.run(({ expectObservable }) => {
        expectObservable(facade.hasPlacedOrder$).toBe('a', { a: false });
      });
    });

    it('should be true upon a successful place order and order load', () => {
      store.dispatch(new DaffCartPlaceOrderSuccess({ orderId: mockOrder.id, cartId: 'cartId' }));
      store.dispatch(new DaffOrderLoadSuccess(mockOrder));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(facade.hasPlacedOrder$).toBe('a', { a: true });
      });
    });
  });
});
