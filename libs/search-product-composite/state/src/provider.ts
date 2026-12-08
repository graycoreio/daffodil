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
  DAFF_PRODUCT_COMPOSITE_STATE_MARKER,
  daffProductCompositeProvideExtraReducers,
  withDaffProductComposite,
} from '@daffodil/product-composite/state';
import { provideDaffSearchState } from '@daffodil/search/state';
import {
  DaffSearchProductStateFeature,
  makeDaffSearchProductStateFeature,
  withDaffSearchProduct,
} from '@daffodil/search-product/state';

import { daffSearchProductCompositeEnsureItemsMetaReducer } from './reducers/ensure-items.meta-reducer';
import { daffSearchProductCompositeReducers } from './reducers/public_api';

/**
 * Adds the search product composite reducers to the composite product and product states.
 * A feature for {@link withDaffSearchProduct}.
 *
 * It adds to the composite product state, so it requires {@link withDaffProductComposite} in the same injector.
 *
 * @example Providing search state with composite product results
 * ```ts
 * import { provideDaffProductState } from '@daffodil/product/state';
 * import { withDaffProductComposite } from '@daffodil/product-composite/state';
 * import { provideDaffSearchState } from '@daffodil/search/state';
 * import { withDaffSearchProduct } from '@daffodil/search-product/state';
 * import { withDaffSearchProductComposite } from '@daffodil/search-product-composite/state';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffProductState(withDaffProductComposite()),
 *     provideDaffSearchState(withDaffSearchProduct(withDaffSearchProductComposite())),
 *   ],
 * };
 * ```
 */
export const withDaffSearchProductComposite = (): DaffSearchProductStateFeature => makeDaffSearchProductStateFeature([
  daffRequireProviders('withDaffSearchProductComposite()', 'injector', DAFF_PRODUCT_COMPOSITE_STATE_MARKER),
  ...daffProductCompositeProvideExtraReducers(combineReducers(daffSearchProductCompositeReducers)),
  ...daffProductProvideMetaReducers(daffSearchProductCompositeEnsureItemsMetaReducer),
]);

/**
 * Provides the search product composite reducers into the composite product and product states.
 * Includes the product, composite product, search, and search product states.
 *
 * @deprecated in favor of {@link withDaffSearchProductComposite}, passed to {@link withDaffSearchProduct}: `provideDaffProductState(withDaffProductComposite()), provideDaffSearchState(withDaffSearchProduct(withDaffSearchProductComposite()))`.
 */
export const provideDaffSearchProductCompositeState = (): EnvironmentProviders => makeEnvironmentProviders([
  provideDaffProductState(withDaffProductComposite()),
  provideDaffSearchState(withDaffSearchProduct(withDaffSearchProductComposite())),
]);
