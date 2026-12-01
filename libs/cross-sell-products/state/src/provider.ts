import {
  inject,
  makeEnvironmentProviders,
} from '@angular/core';

import {
  DAFF_CART_RETRIEVAL_ACTIONS,
  daffCartProvideMetaReducerFactories,
} from '@daffodil/cart/state';
import { daffProductProvideMetaReducerFactories } from '@daffodil/product/state';

import {
  daffCrossSellProductsCartMetaReducerFactory,
  daffCrossSellProductEntitiesMetaReducerFactory,
} from './reducers/public_api';

/**
 * Provides reducers for the cross-sell product redux state.
 * Needs product and cart state provided by either the module or the providers.
 */
export const provideDaffCrossSellState = () => makeEnvironmentProviders([
  daffProductProvideMetaReducerFactories(() => daffCrossSellProductEntitiesMetaReducerFactory(inject(DAFF_CART_RETRIEVAL_ACTIONS))),
  daffCartProvideMetaReducerFactories(() => daffCrossSellProductsCartMetaReducerFactory(inject(DAFF_CART_RETRIEVAL_ACTIONS))),
]);
