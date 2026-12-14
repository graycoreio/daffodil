import { provideHttpClient } from '@angular/common/http';
import {
  importProvidersFrom,
  InjectionToken,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import {
  provideStore,
  Store,
} from '@ngrx/store';

import { DaffTestingCartDriverModule } from '@daffodil/cart/driver/testing';
import {
  DAFF_CART_STORE_FEATURE_KEY,
  daffCartProvideExtraReducers,
  daffCartProvideMetaReducers,
  DaffCartReducersState,
} from '@daffodil/cart/state';

import { makeDaffCartStateFeature } from './feature';
import { provideDaffCartState } from './provider';

describe('@daffodil/cart/state | provideDaffCartState', () => {
  let store: Store<{ [DAFF_CART_STORE_FEATURE_KEY]: DaffCartReducersState }>;
  let extraReducer: jasmine.Spy;
  let metaReducer: jasmine.Spy;

  beforeEach(() => {
    extraReducer = jasmine.createSpy('extraReducer').and.callFake((state) => state);
    metaReducer = jasmine.createSpy('metaReducer').and.callFake((reducer) => reducer);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([]),
        provideStore(),
        provideEffects(),
        importProvidersFrom(DaffTestingCartDriverModule.forRoot()),
        provideDaffCartState(),
        ...daffCartProvideExtraReducers(extraReducer),
        ...daffCartProvideMetaReducers(metaReducer),
      ],
    });

    store = TestBed.inject(Store);
  });

  it('should register the cart feature state', () => {
    let state: DaffCartReducersState;
    store.select(DAFF_CART_STORE_FEATURE_KEY).subscribe((s) => state = s);

    expect(state).toBeDefined();
    expect(state.cart).toBeDefined();
  });

  it('should compose the extra reducers', () => {
    expect(extraReducer).toHaveBeenCalledWith(jasmine.anything(), jasmine.anything());
  });

  it('should apply the meta reducers', () => {
    expect(metaReducer).toHaveBeenCalledWith(jasmine.any(Function));
  });
});

describe('@daffodil/cart/state | provideDaffCartState with features', () => {
  const TEST_TOKEN = new InjectionToken<Array<string>>('TEST_TOKEN');

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([]),
        provideStore(),
        provideEffects(),
        importProvidersFrom(DaffTestingCartDriverModule.forRoot()),
        provideDaffCartState(
          makeDaffCartStateFeature([{ provide: TEST_TOKEN, useValue: 'first', multi: true }]),
          makeDaffCartStateFeature([{ provide: TEST_TOKEN, useValue: 'second', multi: true }]),
        ),
      ],
    });
  });

  it('should still register its feature state', () => {
    let state: any;
    TestBed.inject(Store).subscribe((s) => state = s);

    expect(state[DAFF_CART_STORE_FEATURE_KEY]).toBeDefined();
  });

  it('should include the providers of every feature, in order', () => {
    expect(TestBed.inject(TEST_TOKEN)).toEqual(['first', 'second']);
  });
});
