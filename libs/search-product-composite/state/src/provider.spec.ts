import { importProvidersFrom } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideEffects } from '@ngrx/effects';
import {
  provideStore,
  Store,
} from '@ngrx/store';

import { DaffProductTestingDriverModule } from '@daffodil/product/driver/testing';
import {
  DAFF_PRODUCT_META_REDUCERS,
  DAFF_PRODUCT_STORE_FEATURE_KEY,
} from '@daffodil/product/state';
import { DAFF_COMPOSITE_PRODUCT_STORE_FEATURE_KEY } from '@daffodil/product-composite/state';
import {
  DAFF_SEARCH_PRODUCT_STORE_FEATURE_KEY,
  provideDaffSearchProductState,
} from '@daffodil/search-product/state';

import {
  provideDaffSearchProductCompositeState,
  withDaffSearchProductComposite,
} from './provider';
import { daffSearchProductCompositeEnsureItemsMetaReducer } from './reducers/ensure-items.meta-reducer';

[
  { name: 'withDaffSearchProductComposite', providers: () => provideDaffSearchProductState(withDaffSearchProductComposite()) },
  { name: 'provideDaffSearchProductCompositeState (deprecated)', providers: () => provideDaffSearchProductCompositeState() },
].forEach(({ name, providers }) => {
  describe(`@daffodil/search-product-composite/state | ${name}`, () => {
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

    it('should register the search product, product, and composite product feature states', () => {
      let state: any;
      store.subscribe((s) => state = s);

      expect(state[DAFF_SEARCH_PRODUCT_STORE_FEATURE_KEY]).toBeDefined();
      expect(state[DAFF_PRODUCT_STORE_FEATURE_KEY]).toBeDefined();
      expect(state[DAFF_COMPOSITE_PRODUCT_STORE_FEATURE_KEY]).toBeDefined();
    });

    it('should provide the ensure items meta reducer to the product feature', () => {
      expect(TestBed.inject(DAFF_PRODUCT_META_REDUCERS)).toContain(daffSearchProductCompositeEnsureItemsMetaReducer);
    });
  });
});
