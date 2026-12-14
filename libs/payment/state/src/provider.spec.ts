import { InjectionToken } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  provideStore,
  Store,
} from '@ngrx/store';

import {
  DAFF_PAYMENT_STORE_FEATURE_KEY,
  daffPaymentProvideExtraReducers,
  DaffPaymentReducersState,
} from '@daffodil/payment/state';

import { makeDaffPaymentStateFeature } from './feature';
import { provideDaffPaymentState } from './provider';

describe('@daffodil/payment/state | provideDaffPaymentState', () => {
  let store: Store<{ [DAFF_PAYMENT_STORE_FEATURE_KEY]: DaffPaymentReducersState }>;
  let extraReducer: jasmine.Spy;

  beforeEach(() => {
    extraReducer = jasmine.createSpy('extraReducer').and.callFake((state) => state);

    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideDaffPaymentState(),
        ...daffPaymentProvideExtraReducers(extraReducer),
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

  it('should compose the extra reducers', () => {
    expect(extraReducer).toHaveBeenCalledWith(jasmine.anything(), jasmine.anything());
  });
});

describe('@daffodil/payment/state | provideDaffPaymentState with features', () => {
  const TEST_TOKEN = new InjectionToken<Array<string>>('TEST_TOKEN');
  let store: Store<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideDaffPaymentState(
          makeDaffPaymentStateFeature([{ provide: TEST_TOKEN, useValue: 'first', multi: true }]),
          makeDaffPaymentStateFeature([{ provide: TEST_TOKEN, useValue: 'second', multi: true }]),
        ),
      ],
    });

    store = TestBed.inject(Store);
  });

  it('should still register its feature state', () => {
    let state: any;
    store.subscribe((s) => state = s);

    expect(state[DAFF_PAYMENT_STORE_FEATURE_KEY]).toBeDefined();
  });

  it('should include the providers of every feature, in order', () => {
    expect(TestBed.inject(TEST_TOKEN)).toEqual(['first', 'second']);
  });
});
