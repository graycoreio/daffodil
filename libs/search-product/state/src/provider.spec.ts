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

import { daffMissingProvidersMessage } from '@daffodil/core';
import { DaffProductTestingDriverModule } from '@daffodil/product/driver/testing';
import {
  DAFF_PRODUCT_STORE_FEATURE_KEY,
  provideDaffProductState,
  DAFF_PRODUCT_STATE_MARKER,
} from '@daffodil/product/state';
import { DaffSearchTestingDriverModule } from '@daffodil/search/driver/testing';
import {
  DAFF_SEARCH_STORE_FEATURE_KEY,
  DAFF_SEARCH_EXTRA_REDUCERS,
  provideDaffSearchState,
  withDaffSearchPage,
  DAFF_SEARCH_PAGE_STATE_MARKER,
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
  withDaffSearchProduct,
  withDaffSearchProductPage,
} from './provider';

[
  { name: 'withDaffSearchProduct', providers: () => [provideDaffProductState(), provideDaffSearchState(withDaffSearchProduct())]},
  { name: 'provideDaffSearchProductState (deprecated)', providers: () => [provideDaffSearchProductState()]},
].forEach(({ name, providers }) => {
  describe(`@daffodil/search-product/state | ${name}`, () => {
    let store: Store<DaffSearchProductStateRootSlice>;

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          provideStore(),
          provideEffects(),
          importProvidersFrom(DaffProductTestingDriverModule.forRoot()),
          ...providers(),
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
});

[
  { name: 'withDaffSearchProductPage', providers: () => [provideDaffProductState(), provideDaffSearchState(withDaffSearchPage(), withDaffSearchProduct(withDaffSearchProductPage()))]},
  { name: 'provideDaffSearchProductPageState (deprecated)', providers: () => [provideDaffSearchProductPageState()]},
].forEach(({ name, providers }) => {
  describe(`@daffodil/search-product/state | ${name}`, () => {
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
          ...providers(),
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
});

describe('@daffodil/search-product/state | withDaffSearchProduct with features', () => {
  const TEST_TOKEN = new InjectionToken<Array<string>>('TEST_TOKEN');
  let store: Store<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideEffects(),
        importProvidersFrom(DaffProductTestingDriverModule.forRoot()),
        importProvidersFrom(DaffSearchTestingDriverModule.forRoot()),
        provideDaffProductState(),
        provideDaffSearchState(withDaffSearchProduct(
          makeDaffSearchProductStateFeature([{ provide: TEST_TOKEN, useValue: 'first', multi: true }]),
          makeDaffSearchProductStateFeature([{ provide: TEST_TOKEN, useValue: 'second', multi: true }]),
        )),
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

describe('@daffodil/search-product/state | withDaffSearchProduct without provideDaffProductState', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideDaffSearchState(withDaffSearchProduct()),
      ],
    });
  });

  it('should report that provideDaffProductState is required in the same injector', () => {
    expect(() => TestBed.inject(Store)).toThrowError(
      daffMissingProvidersMessage('withDaffSearchProduct()', 'injector', [DAFF_PRODUCT_STATE_MARKER]),
    );
  });
});

describe('@daffodil/search-product/state | withDaffSearchProductPage without withDaffSearchPage', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideEffects(),
        importProvidersFrom(DaffProductTestingDriverModule.forRoot()),
        importProvidersFrom(DaffSearchTestingDriverModule.forRoot()),
        provideDaffProductState(),
        provideDaffSearchState(withDaffSearchProduct(withDaffSearchProductPage())),
      ],
    });
  });

  it('should report that withDaffSearchPage is required', () => {
    expect(() => TestBed.inject(Store)).toThrowError(
      daffMissingProvidersMessage('withDaffSearchProductPage()', 'ancestors', [DAFF_SEARCH_PAGE_STATE_MARKER]),
    );
  });
});
