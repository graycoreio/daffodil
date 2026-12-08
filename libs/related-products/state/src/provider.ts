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
  DAFF_RELATED_PRODUCTS_STORE_FEATURE_KEY,
  daffRelatedProductsDedupeMetaReducer,
  daffRelatedProductsReducers,
} from './reducers/public_api';

/**
 * Provides the related products state, and the meta reducer that dedupes related products in the product state.
 * A feature for {@link provideDaffProductState}.
 *
 * @example Providing product state with this feature
 * ```ts
 * import { provideDaffProductState } from '@daffodil/product/state';
 * import { withDaffRelatedProducts } from '@daffodil/related-products/state';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffProductState(withDaffRelatedProducts()),
 *   ],
 * };
 * ```
 */
export const withDaffRelatedProducts = (): DaffProductStateFeature => makeDaffProductStateFeature([
  provideState(DAFF_RELATED_PRODUCTS_STORE_FEATURE_KEY, daffRelatedProductsReducers),
  daffProductProvideMetaReducers(daffRelatedProductsDedupeMetaReducer),
]);

/**
 * Provides the default reducers for the related product redux state.
 *
 * @deprecated in favor of {@link withDaffRelatedProducts}, passed to {@link provideDaffProductState}: `provideDaffProductState(withDaffRelatedProducts())`.
 */
export const provideDaffRelatedProductsState = (): EnvironmentProviders => makeEnvironmentProviders(daffProviderFeatureProviders([withDaffRelatedProducts()]));
