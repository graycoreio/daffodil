import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import {
  combineReducers,
  provideState,
} from '@ngrx/store';

import {
  daffProviderFeatureProviders,
  daffRequireProviders,
} from '@daffodil/core';
import {
  DAFF_PRODUCT_STATE_MARKER,
  daffProductProvideExtraReducers,
  provideDaffProductState,
} from '@daffodil/product/state';
import {
  DAFF_SEARCH_PAGE_STATE_MARKER,
  daffSearchProvideExtraReducers,
  DaffSearchStateFeature,
  makeDaffSearchStateFeature,
  provideDaffSearchState,
  withDaffSearchPage,
} from '@daffodil/search/state';

import { DaffSearchProductCollectionEffects } from './effects/collection.effects';
import {
  DaffSearchProductStateFeature,
  makeDaffSearchProductStateFeature,
} from './feature';
import {
  DAFF_SEARCH_PRODUCT_STORE_FEATURE_KEY,
  daffSearchProductReducers,
  daffSearchProductCollectionSearchReducers,
  daffSearchProductProductReducers,
} from './reducers/public_api';

/**
 * The search product feature state and the search product reducers for the search and product states.
 */
const daffSearchProductProviders = () => [
  provideState(DAFF_SEARCH_PRODUCT_STORE_FEATURE_KEY, daffSearchProductReducers),
  daffSearchProvideExtraReducers(combineReducers(daffSearchProductCollectionSearchReducers)),
  daffProductProvideExtraReducers(combineReducers(daffSearchProductProductReducers)),
];

/**
 * Provides the search product feature state and adds the search product reducers to the search and product states.
 * Includes {@link provideDaffProductState} and {@link provideDaffSearchState}.
 *
 * @docs-private
 */
export const provideDaffSearchProductStateCore = (): EnvironmentProviders => makeEnvironmentProviders([
  provideDaffProductState(),
  provideDaffSearchState(),
  ...daffSearchProductProviders(),
]);

/**
 * Provides the search product feature state, and adds the search product reducers to the search and product states.
 * A feature for {@link provideDaffSearchState} that takes its own features, such as {@link withDaffSearchProductPage}.
 *
 * It adds to the product state, so it requires {@link provideDaffProductState} in the same injector.
 *
 * @param features Optional features, such as those exported by other packages as `withDaff*()`.
 *
 * @example Providing search state with search product results
 * ```ts
 * import { provideDaffProductState } from '@daffodil/product/state';
 * import {
 *   provideDaffSearchState,
 *   withDaffSearchPage,
 * } from '@daffodil/search/state';
 * import {
 *   withDaffSearchProduct,
 *   withDaffSearchProductPage,
 * } from '@daffodil/search-product/state';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffProductState(),
 *     provideDaffSearchState(
 *       withDaffSearchPage(),
 *       withDaffSearchProduct(withDaffSearchProductPage()),
 *     ),
 *   ],
 * };
 * ```
 */
export const withDaffSearchProduct = (...features: Array<DaffSearchProductStateFeature>): DaffSearchStateFeature => makeDaffSearchStateFeature([
  ...daffSearchProductProviders(),
  daffRequireProviders('withDaffSearchProduct()', 'injector', DAFF_PRODUCT_STATE_MARKER),
  ...daffProviderFeatureProviders(features),
]);

/**
 * Provides the search product page effects.
 * A feature for {@link withDaffSearchProduct}.
 *
 * It responds to the search page actions, so it requires {@link withDaffSearchPage} in this injector or a parent.
 *
 * @example Providing search product page state
 * ```ts
 * import { provideDaffProductState } from '@daffodil/product/state';
 * import {
 *   provideDaffSearchState,
 *   withDaffSearchPage,
 * } from '@daffodil/search/state';
 * import {
 *   withDaffSearchProduct,
 *   withDaffSearchProductPage,
 * } from '@daffodil/search-product/state';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffProductState(),
 *     provideDaffSearchState(
 *       withDaffSearchPage(),
 *       withDaffSearchProduct(withDaffSearchProductPage()),
 *     ),
 *   ],
 * };
 * ```
 */
export const withDaffSearchProductPage = (): DaffSearchProductStateFeature => makeDaffSearchProductStateFeature([
  provideEffects(DaffSearchProductCollectionEffects),
  daffRequireProviders('withDaffSearchProductPage()', 'ancestors', DAFF_SEARCH_PAGE_STATE_MARKER),
]);

/**
 * Provides the search product state.
 * Includes {@link provideDaffProductState} and {@link provideDaffSearchState}.
 *
 * @deprecated in favor of {@link withDaffSearchProduct}, passed to {@link provideDaffSearchState} alongside {@link provideDaffProductState}: `provideDaffProductState(), provideDaffSearchState(withDaffSearchProduct())`.
 */
export const provideDaffSearchProductState = (): EnvironmentProviders => makeEnvironmentProviders([
  provideDaffSearchProductStateCore(),
]);

/**
 * Provides the search product state and the search product page effects.
 * Includes {@link provideDaffProductState}, {@link provideDaffSearchState}, and {@link withDaffSearchPage}.
 *
 * @deprecated in favor of {@link withDaffSearchProductPage}, passed to {@link withDaffSearchProduct}: `provideDaffProductState(), provideDaffSearchState(withDaffSearchPage(), withDaffSearchProduct(withDaffSearchProductPage()))`.
 */
export const provideDaffSearchProductPageState = (): EnvironmentProviders => makeEnvironmentProviders([
  provideDaffProductState(),
  provideDaffSearchState(withDaffSearchPage()),
  ...daffSearchProductProviders(),
  provideEffects(DaffSearchProductCollectionEffects),
]);
