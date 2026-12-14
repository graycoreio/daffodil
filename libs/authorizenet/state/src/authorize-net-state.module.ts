import {
  inject,
  ModuleWithProviders,
  NgModule,
} from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import {
  combineReducers,
  StoreModule,
} from '@ngrx/store';


import { daffProvideMarker } from '@daffodil/core';
import { daffComposeReducers } from '@daffodil/core/state';

import {
  DaffAuthorizeNetStateConfig,
  daffAuthorizeNetStateDefaultConfig,
  provideDaffAuthorizeNetStateConfig,
} from './config/public_api';
import { DaffAuthorizeNetEffects } from './effects/authorize-net.effects';
import { DAFF_AUTHORIZENET_STATE_MARKER } from './marker';
import { daffAuthorizeNetReducer } from './reducers/authorize-net/authorize-net.reducer';
import { DAFF_AUTHORIZENET_STORE_FEATURE_KEY } from './reducers/authorizenet-store-feature-key';
import { DAFF_AUTHORIZE_NET_EXTRA_REDUCERS } from './reducers/token/extra.token';
import {
  DAFF_AUTHORIZE_NET_REDUCERS,
  provideDaffAuthorizeNetReducersFactory,
} from './reducers/token/reducers.token';

/**
 * @deprecated in favor of {@link provideDaffAuthorizeNetState} Deprecated in version 0.95.0. Will be removed in version 0.98.0.
 */
@NgModule({
  imports: [
    StoreModule.forFeature(DAFF_AUTHORIZENET_STORE_FEATURE_KEY, DAFF_AUTHORIZE_NET_REDUCERS),
    EffectsModule.forFeature([DaffAuthorizeNetEffects]),
  ],
  providers: [
    daffProvideMarker(DAFF_AUTHORIZENET_STATE_MARKER),
    provideDaffAuthorizeNetStateConfig(daffAuthorizeNetStateDefaultConfig),
    provideDaffAuthorizeNetReducersFactory(() => daffComposeReducers([
      combineReducers({
        authorizeNet: daffAuthorizeNetReducer,
      }),
      ...inject(DAFF_AUTHORIZE_NET_EXTRA_REDUCERS),
    ])),
  ],
})
export class DaffAuthorizeNetStateModule {
  static withConfig(config: Partial<DaffAuthorizeNetStateConfig> = {}): ModuleWithProviders<DaffAuthorizeNetStateModule> {
    return {
      ngModule: DaffAuthorizeNetStateModule,
      providers: [
        provideDaffAuthorizeNetStateConfig({
          ...daffAuthorizeNetStateDefaultConfig,
          ...config,
        }),
      ],
    };
  }
}
