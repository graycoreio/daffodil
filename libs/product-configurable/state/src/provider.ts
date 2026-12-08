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

import { DAFF_PRODUCT_CONFIGURABLE_STATE_MARKER } from './marker';
import { daffConfigurableProductReducers } from './reducers/configurable-product-reducers';
import { DAFF_CONFIGURABLE_PRODUCT_STORE_FEATURE_KEY } from './reducers/configurable-product-store-feature-key';
import { daffProductConfigurableEnsureChildrenMetaReducer } from './reducers/ensure-children.meta-reducer';
import { DAFF_PRODUCT_CONFIGURABLE_EXTRA_REDUCERS } from './reducers/injection-tokens/extra.token';
import {
  DAFF_PRODUCT_CONFIGURABLE_REDUCERS,
  provideDaffProductConfigurableReducersFactory,
} from './reducers/injection-tokens/reducers.token';

/**
 * Provides the configurable product state, and the meta reducer that keeps configurable product variants in the product state.
 * A feature for {@link provideDaffProductState}.
 *
 * @example Providing product state with this feature
 * ```ts
 * import { provideDaffProductState } from '@daffodil/product/state';
 * import { withDaffProductConfigurable } from '@daffodil/product-configurable/state';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffProductState(withDaffProductConfigurable()),
 *   ],
 * };
 * ```
 */
export const withDaffProductConfigurable = (): DaffProductStateFeature => makeDaffProductStateFeature([
  daffProvideMarker(DAFF_PRODUCT_CONFIGURABLE_STATE_MARKER),
  provideState(DAFF_CONFIGURABLE_PRODUCT_STORE_FEATURE_KEY, DAFF_PRODUCT_CONFIGURABLE_REDUCERS),
  daffProductProvideMetaReducers(daffProductConfigurableEnsureChildrenMetaReducer),
  provideDaffProductConfigurableReducersFactory(() => daffComposeReducers([
    combineReducers(daffConfigurableProductReducers),
    ...inject(DAFF_PRODUCT_CONFIGURABLE_EXTRA_REDUCERS),
  ])),
]);

/**
 * Provides the default reducers for the configurable product redux state.
 *
 * @deprecated in favor of {@link withDaffProductConfigurable}, passed to {@link provideDaffProductState}: `provideDaffProductState(withDaffProductConfigurable())`.
 */
export const provideDaffProductConfigurableState = (): EnvironmentProviders => makeEnvironmentProviders(daffProviderFeatureProviders([withDaffProductConfigurable()]));
