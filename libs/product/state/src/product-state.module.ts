import {
  inject,
  NgModule,
} from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import {
  combineReducers,
  StoreModule,
} from '@ngrx/store';


import { daffProvideMarker } from '@daffodil/core';
import { daffComposeReducers } from '@daffodil/core/state';

import { DaffProductGridEffects } from './effects/product-grid.effects';
import { DaffProductPageEffects } from './effects/product-page.effects';
import { DaffProductEffects } from './effects/product.effects';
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
 * A module that provides the default reducers and effects for the product redux state.
 *
 * @deprecated in favor of {@link provideDaffProductState} Deprecated in version 0.95.0. Will be removed in version 0.98.0.
 */
@NgModule({
  imports: [
    StoreModule.forFeature(DAFF_PRODUCT_STORE_FEATURE_KEY, DAFF_PRODUCT_REDUCERS, DAFF_PRODUCT_STORE_CONFIG),
    EffectsModule.forFeature([
      DaffProductGridEffects,
      DaffProductEffects,
      DaffProductPageEffects,
    ]),
  ],
  providers: [
    daffProvideMarker(DAFF_PRODUCT_STATE_MARKER),
    provideDaffProductReducersFactory(() => daffComposeReducers([
      combineReducers(daffProductReducers),
      ...inject(DAFF_PRODUCT_EXTRA_REDUCERS),
    ])),
  ],
})
export class DaffProductStateModule { }
