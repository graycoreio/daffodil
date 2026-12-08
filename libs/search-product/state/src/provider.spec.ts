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

import { DaffProductTestingDriverModule } from '@daffodil/product/driver/testing';
import { DAFF_PRODUCT_STORE_FEATURE_KEY } from '@daffodil/product/state';
import { DaffSearchTestingDriverModule } from '@daffodil/search/driver/testing';
import {
  DAFF_SEARCH_STORE_FEATURE_KEY,
  DAFF_SEARCH_EXTRA_REDUCERS,
} from '@daffodil/search/state';
import {
  DAFF_SEARCH_PRODUCT_STORE_FEATURE_KEY,
  DaffSearchProductStateRootSlice,
} from '@daffodil/search-product/state';

import { DaffSearchProductCollectionEffects } from './effects/collection.effects';
import { makeDaffSearchProductStateFeature } from './feature';
import {
  provideDaffSearchProductPageState,
  provideDaffSearchProductState,
} from './provider';

describe('@daffodil/search-product/state | provideDaffSearchProductState', () => {
  let store: Store<DaffSearchProductStateRootSlice>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideEffects(),
        importProvidersFrom(DaffProductTestingDriverModule.forRoot()),
        provideDaffSearchProductState(),
      ],
    });

    store = TestBed.inject(Store);
  });

  it('should register the search product, search, and product feature states', () => {
    let state: DaffSearchProductStateRootSlice;
    store.subscribe((s) => state = s);

    expect(state[DAFF_SEARCH_PRODUCT_STORE_FEATURE_KEY].productCollection).toBeDefined();
    expect(state[DAFF_SEARCH_STORE_FEATURE_KEY]).toBeDefined();
    expect(state[DAFF_PRODUCT_STORE_FEATURE_KEY]).toBeDefined();
  });
});

describe('@daffodil/search-product/state | provideDaffSearchProductPageState', () => {
  let store: Store<DaffSearchProductStateRootSlice>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideEffects(),
        importProvidersFrom(
          DaffProductTestingDriverModule.forRoot(),
          DaffSearchTestingDriverModule.forRoot(),
        ),
        provideDaffSearchProductPageState(),
      ],
    });

    store = TestBed.inject(Store);
  });

  it('should register the search product feature state', () => {
    let state: DaffSearchProductStateRootSlice;
    store.subscribe((s) => state = s);

    expect(state[DAFF_SEARCH_PRODUCT_STORE_FEATURE_KEY]).toBeDefined();
  });

  it('should provide the collection effects', () => {
    expect(TestBed.inject(DaffSearchProductCollectionEffects)).toBeTruthy();
  });
});

describe('@daffodil/search-product/state | provideDaffSearchProductState with features', () => {
  const TEST_TOKEN = new InjectionToken<Array<string>>('TEST_TOKEN');
  let store: Store<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideEffects(),
        importProvidersFrom(DaffProductTestingDriverModule.forRoot()),
        importProvidersFrom(DaffSearchTestingDriverModule.forRoot()),
        provideDaffSearchProductState(
          makeDaffSearchProductStateFeature([{ provide: TEST_TOKEN, useValue: 'first', multi: true }]),
          makeDaffSearchProductStateFeature([{ provide: TEST_TOKEN, useValue: 'second', multi: true }]),
        ),
      ],
    });

    store = TestBed.inject(Store);
  });

  it('should still register its feature state', () => {
    let state: any;
    store.subscribe((s) => state = s);

    expect(state[DAFF_SEARCH_PRODUCT_STORE_FEATURE_KEY]).toBeDefined();
  });

  it('should include the providers of every feature, in order', () => {
    expect(TestBed.inject(TEST_TOKEN)).toEqual(['first', 'second']);
  });

  it('should register its own extra search reducer once, however many features are passed', () => {
    expect(TestBed.inject(DAFF_SEARCH_EXTRA_REDUCERS).length).toEqual(1);
  });
});

describe('@daffodil/search-product/state | provideDaffSearchProductPageState with features', () => {
  const TEST_TOKEN = new InjectionToken<Array<string>>('TEST_TOKEN');
  let store: Store<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideEffects(),
        importProvidersFrom(DaffProductTestingDriverModule.forRoot()),
        importProvidersFrom(DaffSearchTestingDriverModule.forRoot()),
        provideDaffSearchProductPageState(
          makeDaffSearchProductStateFeature([{ provide: TEST_TOKEN, useValue: 'first', multi: true }]),
          makeDaffSearchProductStateFeature([{ provide: TEST_TOKEN, useValue: 'second', multi: true }]),
        ),
      ],
    });

    store = TestBed.inject(Store);
  });

  it('should still register its feature state', () => {
    let state: any;
    store.subscribe((s) => state = s);

    expect(state[DAFF_SEARCH_PRODUCT_STORE_FEATURE_KEY]).toBeDefined();
  });

  it('should include the providers of every feature, in order', () => {
    expect(TestBed.inject(TEST_TOKEN)).toEqual(['first', 'second']);
  });

  it('should register its own extra search reducer once, however many features are passed', () => {
    expect(TestBed.inject(DAFF_SEARCH_EXTRA_REDUCERS).length).toEqual(1);
  });
});
