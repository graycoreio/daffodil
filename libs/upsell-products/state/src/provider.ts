import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';
import { provideState } from '@ngrx/store';

import { daffProviderFeatureProviders } from '@daffodil/core';
import {
  daffProductProvideMetaReducers,
  DaffProductStateFeature,
  makeDaffProductStateFeature,
} from '@daffodil/product/state';

import {
  DAFF_UPSELL_PRODUCTS_STORE_FEATURE_KEY,
  daffUpsellProductsDedupeMetaReducer,
  daffUpsellProductsReducers,
} from './reducers/public_api';

/**
 * Provides the upsell products state, and the meta reducer that dedupes upsell products in the product state.
 * A feature for {@link provideDaffProductState}.
 *
 * @example Providing product state with this feature
 * ```ts
 * import { provideDaffProductState } from '@daffodil/product/state';
 * import { withDaffUpsellProducts } from '@daffodil/upsell-products/state';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffProductState(withDaffUpsellProducts()),
 *   ],
 * };
 * ```
 */
export const withDaffUpsellProducts = (): DaffProductStateFeature => makeDaffProductStateFeature([
  provideState(DAFF_UPSELL_PRODUCTS_STORE_FEATURE_KEY, daffUpsellProductsReducers),
  daffProductProvideMetaReducers(daffUpsellProductsDedupeMetaReducer),
]);

/**
 * Provides the default reducers for the upsell product redux state.
 *
 * @deprecated in favor of {@link withDaffUpsellProducts}, passed to {@link provideDaffProductState}: `provideDaffProductState(withDaffUpsellProducts())`.
 */
export const provideDaffUpsellProductsState = (): EnvironmentProviders => makeEnvironmentProviders(daffProviderFeatureProviders([withDaffUpsellProducts()]));
