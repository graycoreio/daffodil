import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';
import { provideState } from '@ngrx/store';

import {
  DAFF_CART_RETRIEVAL_ACTIONS,
  daffCartProvideMetaReducerFactories,
} from '@daffodil/cart/state';
import { daffProductProvideMetaReducerFactories } from '@daffodil/product/state';

import {
  DAFF_CROSS_SELL_PRODUCTS_REDUCERS,
  DAFF_CROSS_SELL_PRODUCTS_STORE_FEATURE_KEY,
  daffCrossSellProductsCartMetaReducerFactory,
  daffCrossSellProductEntitiesMetaReducerFactory,
  daffCrossSellProductsReducerFactory,
} from './reducers/public_api';

/**
 * Provides the reducers of the cross-sell product redux state.
 * It needs the product and cart state, provided by either their modules or their providers.
 */
export const provideDaffCrossSellState = (): EnvironmentProviders => makeEnvironmentProviders([
  {
    provide: DAFF_CROSS_SELL_PRODUCTS_REDUCERS,
    useFactory: () => ({
      crossSellProducts: daffCrossSellProductsReducerFactory(inject(DAFF_CART_RETRIEVAL_ACTIONS)),
    }),
  },
  provideState(DAFF_CROSS_SELL_PRODUCTS_STORE_FEATURE_KEY, DAFF_CROSS_SELL_PRODUCTS_REDUCERS),
  daffProductProvideMetaReducerFactories(() => daffCrossSellProductEntitiesMetaReducerFactory(inject(DAFF_CART_RETRIEVAL_ACTIONS))),
  daffCartProvideMetaReducerFactories(() => daffCrossSellProductsCartMetaReducerFactory(inject(DAFF_CART_RETRIEVAL_ACTIONS))),
]);
