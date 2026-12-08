import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';
import { combineReducers } from '@ngrx/store';

import { daffRequireProviders } from '@daffodil/core';
import {
  daffProductProvideMetaReducers,
  provideDaffProductState,
} from '@daffodil/product/state';
import {
  DAFF_PRODUCT_CONFIGURABLE_STATE_MARKER,
  daffProductConfigurableProvideExtraReducers,
  withDaffProductConfigurable,
} from '@daffodil/product-configurable/state';
import { provideDaffSearchState } from '@daffodil/search/state';
import {
  DaffSearchProductStateFeature,
  makeDaffSearchProductStateFeature,
  withDaffSearchProduct,
} from '@daffodil/search-product/state';

import { daffSearchProductConfigurableEnsureChildrenMetaReducer } from './reducers/ensure-children.meta-reducer';
import { daffSearchProductConfigurableReducers } from './reducers/public_api';

/**
 * Adds the search product configurable reducers to the configurable product and product states.
 * A feature for {@link withDaffSearchProduct}.
 *
 * It adds to the configurable product state, so it requires {@link withDaffProductConfigurable} in the same injector.
 *
 * @example Providing search state with configurable product results
 * ```ts
 * import { provideDaffProductState } from '@daffodil/product/state';
 * import { withDaffProductConfigurable } from '@daffodil/product-configurable/state';
 * import { provideDaffSearchState } from '@daffodil/search/state';
 * import { withDaffSearchProduct } from '@daffodil/search-product/state';
 * import { withDaffSearchProductConfigurable } from '@daffodil/search-product-configurable/state';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffProductState(withDaffProductConfigurable()),
 *     provideDaffSearchState(withDaffSearchProduct(withDaffSearchProductConfigurable())),
 *   ],
 * };
 * ```
 */
export const withDaffSearchProductConfigurable = (): DaffSearchProductStateFeature => makeDaffSearchProductStateFeature([
  daffRequireProviders('withDaffSearchProductConfigurable()', 'injector', DAFF_PRODUCT_CONFIGURABLE_STATE_MARKER),
  daffProductConfigurableProvideExtraReducers(combineReducers(daffSearchProductConfigurableReducers)),
  daffProductProvideMetaReducers(daffSearchProductConfigurableEnsureChildrenMetaReducer),
]);

/**
 * Provides the search product configurable reducers into the configurable product and product states.
 * Includes the product, configurable product, search, and search product states.
 *
 * @deprecated in favor of {@link withDaffSearchProductConfigurable}, passed to {@link withDaffSearchProduct}: `provideDaffProductState(withDaffProductConfigurable()), provideDaffSearchState(withDaffSearchProduct(withDaffSearchProductConfigurable()))`.
 */
export const provideDaffSearchProductConfigurableState = (): EnvironmentProviders => makeEnvironmentProviders([
  provideDaffProductState(withDaffProductConfigurable()),
  provideDaffSearchState(withDaffSearchProduct(withDaffSearchProductConfigurable())),
]);
