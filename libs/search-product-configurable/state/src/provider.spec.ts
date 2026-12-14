import { importProvidersFrom } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideEffects } from '@ngrx/effects';
import {
  provideStore,
  Store,
} from '@ngrx/store';

import { daffMissingProvidersMessage } from '@daffodil/core';
import { DaffProductTestingDriverModule } from '@daffodil/product/driver/testing';
import {
  DAFF_PRODUCT_META_REDUCERS,
  DAFF_PRODUCT_STORE_FEATURE_KEY,
  provideDaffProductState,
} from '@daffodil/product/state';
import {
  DAFF_CONFIGURABLE_PRODUCT_STORE_FEATURE_KEY,
  DAFF_PRODUCT_CONFIGURABLE_STATE_MARKER,
  withDaffProductConfigurable,
} from '@daffodil/product-configurable/state';
import { provideDaffSearchState } from '@daffodil/search/state';
import {
  DAFF_SEARCH_PRODUCT_STORE_FEATURE_KEY,
  withDaffSearchProduct,
} from '@daffodil/search-product/state';

import {
  provideDaffSearchProductConfigurableState,
  withDaffSearchProductConfigurable,
} from './provider';
import { daffSearchProductConfigurableEnsureChildrenMetaReducer } from './reducers/ensure-children.meta-reducer';

[
  { name: 'withDaffSearchProductConfigurable', providers: () => [provideDaffProductState(withDaffProductConfigurable()), provideDaffSearchState(withDaffSearchProduct(withDaffSearchProductConfigurable()))]},
  { name: 'provideDaffSearchProductConfigurableState (deprecated)', providers: () => provideDaffSearchProductConfigurableState() },
].forEach(({ name, providers }) => {
  describe(`@daffodil/search-product-configurable/state | ${name}`, () => {
    let store: Store<any>;

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          provideStore(),
          provideEffects(),
          importProvidersFrom(DaffProductTestingDriverModule.forRoot()),
          providers(),
        ],
      });

      store = TestBed.inject(Store);
    });

    it('should register the search product, product, and configurable product feature states', () => {
      let state: any;
      store.subscribe((s) => state = s);

      expect(state[DAFF_SEARCH_PRODUCT_STORE_FEATURE_KEY]).toBeDefined();
      expect(state[DAFF_PRODUCT_STORE_FEATURE_KEY]).toBeDefined();
      expect(state[DAFF_CONFIGURABLE_PRODUCT_STORE_FEATURE_KEY]).toBeDefined();
    });

    it('should provide the ensure children meta reducer to the product feature', () => {
      expect(TestBed.inject(DAFF_PRODUCT_META_REDUCERS)).toContain(daffSearchProductConfigurableEnsureChildrenMetaReducer);
    });
  });
});

describe('@daffodil/search-product-configurable/state | withDaffSearchProductConfigurable without withDaffProductConfigurable', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideEffects(),
        importProvidersFrom(DaffProductTestingDriverModule.forRoot()),
        provideDaffProductState(),
        provideDaffSearchState(withDaffSearchProduct(withDaffSearchProductConfigurable())),
      ],
    });
  });

  it('should report that withDaffProductConfigurable is required in the same injector', () => {
    expect(() => TestBed.inject(Store)).toThrowError(
      daffMissingProvidersMessage('withDaffSearchProductConfigurable()', 'injector', [DAFF_PRODUCT_CONFIGURABLE_STATE_MARKER]),
    );
  });
});
