import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';
import {
  combineReducers,
  provideState,
} from '@ngrx/store';

import {
  daffProvideMarker,
  daffProviderFeatureProviders,
} from '@daffodil/core';
import { daffComposeReducers } from '@daffodil/core/state';
import {
  daffProductProvideMetaReducers,
  DaffProductStateFeature,
  makeDaffProductStateFeature,
} from '@daffodil/product/state';

import { DAFF_PRODUCT_COMPOSITE_STATE_MARKER } from './marker';
import { daffCompositeProductReducers } from './reducers/composite-product-reducers';
import { daffProductCompositeEnsureItemsMetaReducer } from './reducers/ensure-items.meta-reducer';
import { DAFF_PRODUCT_COMPOSITE_EXTRA_REDUCERS } from './reducers/injection-tokens/extra.token';
import {
  DAFF_PRODUCT_COMPOSITE_REDUCERS,
  provideDaffProductCompositeReducersFactory,
} from './reducers/injection-tokens/reducers.token';
import { DAFF_COMPOSITE_PRODUCT_STORE_FEATURE_KEY } from './reducers/public_api';

/**
 * Provides the composite product state, and the meta reducer that keeps composite product items in the product state.
 * A feature for {@link provideDaffProductState}.
 *
 * @example Providing product state with this feature
 * ```ts
 * import { provideDaffProductState } from '@daffodil/product/state';
 * import { withDaffProductComposite } from '@daffodil/product-composite/state';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffProductState(withDaffProductComposite()),
 *   ],
 * };
 * ```
 */
export const withDaffProductComposite = (): DaffProductStateFeature => makeDaffProductStateFeature([
  daffProvideMarker(DAFF_PRODUCT_COMPOSITE_STATE_MARKER),
  provideState(DAFF_COMPOSITE_PRODUCT_STORE_FEATURE_KEY, DAFF_PRODUCT_COMPOSITE_REDUCERS),
  ...daffProductProvideMetaReducers(daffProductCompositeEnsureItemsMetaReducer),
  provideDaffProductCompositeReducersFactory(() => daffComposeReducers([
    combineReducers(daffCompositeProductReducers),
    ...inject(DAFF_PRODUCT_COMPOSITE_EXTRA_REDUCERS),
  ])),
]);

/**
 * Provides the default reducers for composite product redux state.
 *
 * @deprecated in favor of {@link withDaffProductComposite}, passed to {@link provideDaffProductState}: `provideDaffProductState(withDaffProductComposite())`.
 */
export const provideDaffProductCompositeState = (): EnvironmentProviders => makeEnvironmentProviders(daffProviderFeatureProviders([withDaffProductComposite()]));
