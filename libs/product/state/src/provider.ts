import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import {
  combineReducers,
  provideState,
} from '@ngrx/store';

import {
  daffProviderFeatureProviders,
  daffProvideMarker,
} from '@daffodil/core';
import { daffComposeReducers } from '@daffodil/core/state';

import { DaffProductGridEffects } from './effects/product-grid.effects';
import { DaffProductPageEffects } from './effects/product-page.effects';
import { DaffProductEffects } from './effects/product.effects';
import { DaffProductStateFeature } from './feature';
import { DAFF_PRODUCT_STATE_MARKER } from './marker';
import { DAFF_PRODUCT_STORE_CONFIG } from './reducers/injection-tokens/config.token';
import { DAFF_PRODUCT_EXTRA_REDUCERS } from './reducers/injection-tokens/extra.token';
import {
  DAFF_PRODUCT_REDUCERS,
  provideDaffProductReducersFactory,
} from './reducers/injection-tokens/reducers.token';
import { daffProductReducers } from './reducers/product-reducers';
import { DAFF_PRODUCT_STORE_FEATURE_KEY } from './reducers/public_api';

/**
 * Provides the default reducers and effects for the product redux state.
 *
 * @param features Optional features, such as those exported by other packages as `withDaff*()`.
 */
export const provideDaffProductState = (...features: Array<DaffProductStateFeature>): EnvironmentProviders => makeEnvironmentProviders([
  daffProvideMarker(DAFF_PRODUCT_STATE_MARKER),
  provideState(DAFF_PRODUCT_STORE_FEATURE_KEY, DAFF_PRODUCT_REDUCERS, DAFF_PRODUCT_STORE_CONFIG),
  provideEffects(
    DaffProductGridEffects,
    DaffProductEffects,
    DaffProductPageEffects,
  ),
  provideDaffProductReducersFactory(() => daffComposeReducers([
    combineReducers(daffProductReducers),
    ...inject(DAFF_PRODUCT_EXTRA_REDUCERS),
  ])),
  ...daffProviderFeatureProviders(features),
]);
