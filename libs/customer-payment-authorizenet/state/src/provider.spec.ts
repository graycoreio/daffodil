import { TestBed } from '@angular/core/testing';
import {
  provideStore,
  Store,
} from '@ngrx/store';

import {
  DAFF_AUTHORIZE_NET_EXTRA_REDUCERS,
  DAFF_AUTHORIZENET_STATE_MARKER,
} from '@daffodil/authorizenet/state';
import {
  daffMissingProvidersMessage,
  daffProvideMarker,
} from '@daffodil/core';
import { DAFF_CUSTOMER_PAYMENT_AUTHORIZENET_PAYMENT_KIND } from '@daffodil/customer-payment-authorizenet';
import {
  DAFF_PAYMENT_AVAILABLE_PROCESSORS,
  DAFF_PAYMENT_STORE_FEATURE_KEY,
  DaffPaymentReducersState,
  provideDaffPaymentState,
} from '@daffodil/payment/state';

import {
  provideDaffCustomerPaymentAuthorizeNetPaymentState,
  withDaffCustomerPaymentAuthorizeNetPayment,
} from './provider';

[
  { name: 'withDaffCustomerPaymentAuthorizeNetPayment', providers: () => [daffProvideMarker(DAFF_AUTHORIZENET_STATE_MARKER), provideDaffPaymentState(withDaffCustomerPaymentAuthorizeNetPayment())]},
  { name: 'provideDaffCustomerPaymentAuthorizeNetPaymentState (deprecated)', providers: () => provideDaffCustomerPaymentAuthorizeNetPaymentState() },
].forEach(({ name, providers }) => {
  describe(`@daffodil/customer-payment-authorizenet/state | ${name}`, () => {
    let store: Store<{ [DAFF_PAYMENT_STORE_FEATURE_KEY]: DaffPaymentReducersState }>;

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          provideStore(),
          providers(),
        ],
      });

      store = TestBed.inject(Store);
    });

    it('should register the payment feature state', () => {
      let state: DaffPaymentReducersState;
      store.select(DAFF_PAYMENT_STORE_FEATURE_KEY).subscribe((s) => state = s);

      expect(state).toBeDefined();
      expect(state.payment).toBeDefined();
    });

    it('should register customer authorizenet as an available payment processor', () => {
      expect(TestBed.inject(DAFF_PAYMENT_AVAILABLE_PROCESSORS).map(({ kind }) => kind)).toContain(DAFF_CUSTOMER_PAYMENT_AUTHORIZENET_PAYMENT_KIND);
    });

    it('should provide an extra authorizenet reducer', () => {
      expect(TestBed.inject(DAFF_AUTHORIZE_NET_EXTRA_REDUCERS).length).toEqual(1);
    });
  });
});

describe('@daffodil/customer-payment-authorizenet/state | withDaffCustomerPaymentAuthorizeNetPayment without provideDaffAuthorizeNetState', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideDaffPaymentState(withDaffCustomerPaymentAuthorizeNetPayment()),
      ],
    });
  });

  it('should report that provideDaffAuthorizeNetState is required in the same injector', () => {
    expect(() => TestBed.inject(Store)).toThrowError(
      daffMissingProvidersMessage('withDaffCustomerPaymentAuthorizeNetPayment()', 'injector', [DAFF_AUTHORIZENET_STATE_MARKER]),
    );
  });
});
