import {
  importProvidersFrom,
  InjectionToken,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideEffects } from '@ngrx/effects';
import {
  provideStore,
  Store,
} from '@ngrx/store';

import { DaffCustomerTestingDriverModule } from '@daffodil/customer/driver/testing';
import {
  DAFF_CUSTOMER_STORE_FEATURE_KEY,
  daffCustomerProvideExtraReducers,
  DaffCustomerReducersState,
} from '@daffodil/customer/state';

import { makeDaffCustomerStateFeature } from './feature';
import { provideDaffCustomerState } from './provider';

describe('@daffodil/customer/state | provideDaffCustomerState', () => {
  let store: Store<{ [DAFF_CUSTOMER_STORE_FEATURE_KEY]: DaffCustomerReducersState }>;
  let extraReducer: jasmine.Spy;

  beforeEach(() => {
    extraReducer = jasmine.createSpy('extraReducer').and.callFake((state) => state);

    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideEffects(),
        importProvidersFrom(DaffCustomerTestingDriverModule.forRoot()),
        provideDaffCustomerState(),
        ...daffCustomerProvideExtraReducers(extraReducer),
      ],
    });

    store = TestBed.inject(Store);
  });

  it('should register the customer feature state', () => {
    let state: DaffCustomerReducersState;
    store.select(DAFF_CUSTOMER_STORE_FEATURE_KEY).subscribe((s) => state = s);

    expect(state).toBeDefined();
    expect(state.customer).toBeDefined();
  });

  it('should compose the extra reducers', () => {
    expect(extraReducer).toHaveBeenCalledWith(jasmine.anything(), jasmine.anything());
  });
});

describe('@daffodil/customer/state | provideDaffCustomerState with features', () => {
  const TEST_TOKEN = new InjectionToken<Array<string>>('TEST_TOKEN');
  let store: Store<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideEffects(),
        importProvidersFrom(DaffCustomerTestingDriverModule.forRoot()),
        provideDaffCustomerState(
          makeDaffCustomerStateFeature([{ provide: TEST_TOKEN, useValue: 'first', multi: true }]),
          makeDaffCustomerStateFeature([{ provide: TEST_TOKEN, useValue: 'second', multi: true }]),
        ),
      ],
    });

    store = TestBed.inject(Store);
  });

  it('should still register its feature state', () => {
    let state: any;
    store.subscribe((s) => state = s);

    expect(state[DAFF_CUSTOMER_STORE_FEATURE_KEY]).toBeDefined();
  });

  it('should include the providers of every feature, in order', () => {
    expect(TestBed.inject(TEST_TOKEN)).toEqual(['first', 'second']);
  });
});
