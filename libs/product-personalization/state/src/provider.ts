import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';
import {
  combineReducers,
  provideState,
} from '@ngrx/store';

import { daffComposeReducers } from '@daffodil/core/state';
import { daffProductProvideMetaReducers } from '@daffodil/product/state';
import {
  DAFF_PERSONALIZATION_BUILT_IN_TYPES,
  provideDaffPersonalizationTypes,
} from '@daffodil/product-personalization';

import { daffProductPersonalizationEnsureOptionsMetaReducer } from './reducers/ensure-options.meta-reducer';
import { DAFF_PRODUCT_PERSONALIZATION_STORE_FEATURE_KEY } from './reducers/feature-key';
import {
  DAFF_PRODUCT_PERSONALIZATION_EXTRA_REDUCERS,
  DAFF_PRODUCT_PERSONALIZATION_REDUCERS,
  provideDaffProductPersonalizationReducersFactory,
} from './reducers/injection-tokens/public_api';
import { daffProductPersonalizationReducers } from './reducers/reducers';

/**
 * Provides the product personalization state and registers the built-in personalization types.
 * Requires the product state to be provided.
 */
export const provideDaffProductPersonalizationState = (): EnvironmentProviders => makeEnvironmentProviders([
  provideState(DAFF_PRODUCT_PERSONALIZATION_STORE_FEATURE_KEY, DAFF_PRODUCT_PERSONALIZATION_REDUCERS),
  ...daffProductProvideMetaReducers(daffProductPersonalizationEnsureOptionsMetaReducer),
  provideDaffProductPersonalizationReducersFactory(() => daffComposeReducers([
    combineReducers(daffProductPersonalizationReducers),
    ...inject(DAFF_PRODUCT_PERSONALIZATION_EXTRA_REDUCERS),
  ])),
  ...provideDaffPersonalizationTypes(...DAFF_PERSONALIZATION_BUILT_IN_TYPES),
]);
