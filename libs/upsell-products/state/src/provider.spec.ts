import { TestBed } from '@angular/core/testing';
import { provideEffects } from '@ngrx/effects';
import {
  provideStore,
  Store,
} from '@ngrx/store';

import { provideDaffProductTestingDriver } from '@daffodil/product/driver/testing';
import {
  DAFF_PRODUCT_META_REDUCERS,
  provideDaffProductState,
} from '@daffodil/product/state';
import {
  DAFF_UPSELL_PRODUCTS_STORE_FEATURE_KEY,
  daffUpsellProductsDedupeMetaReducer,
  DaffUpsellProductsReducersState,
} from '@daffodil/upsell-products/state';


import {
  provideDaffUpsellProductsState,
  withDaffUpsellProducts,
} from './provider';

[
  { name: 'withDaffUpsellProducts', providers: () => [provideEffects(), provideDaffProductTestingDriver(), provideDaffProductState(withDaffUpsellProducts())]},
  { name: 'provideDaffUpsellProductsState (deprecated)', providers: () => [provideDaffUpsellProductsState()]},
].forEach(({ name, providers }) => {
  describe(`@daffodil/upsell-products/state | ${name}`, () => {
    let store: Store<{ [DAFF_UPSELL_PRODUCTS_STORE_FEATURE_KEY]: DaffUpsellProductsReducersState }>;

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          provideStore(),
          ...providers(),
        ],
      });

      store = TestBed.inject(Store);
    });

    it('should register the upsell products feature state', () => {
      let state: DaffUpsellProductsReducersState;
      store.select(DAFF_UPSELL_PRODUCTS_STORE_FEATURE_KEY).subscribe((s) => state = s);

      expect(state).toBeDefined();
      expect(state.upsellProducts).toBeDefined();
    });

    it('should provide the dedupe meta reducer to the product feature', () => {
      expect(TestBed.inject(DAFF_PRODUCT_META_REDUCERS)).toContain(daffUpsellProductsDedupeMetaReducer);
    });
  });
});
