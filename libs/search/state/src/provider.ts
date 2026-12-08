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

import {
  DaffSearchStateConfig,
  provideDaffSearchStateConfig,
  DAFF_SEARCH_STATE_CONFIG_DEFAULT,
} from './config/public_api';
import { DaffSearchIncrementalEffects } from './effects/incremental.effects';
import { DaffSearchPageEffects } from './effects/page.effects';
import {
  DaffSearchStateFeature,
  makeDaffSearchStateFeature,
} from './feature';
import { DAFF_SEARCH_PAGE_STATE_MARKER } from './marker';
import { DAFF_SEARCH_STORE_FEATURE_KEY } from './reducers/public_api';
import { daffSearchReducers } from './reducers/reducers';
import { DAFF_SEARCH_EXTRA_REDUCERS } from './reducers/token/extra.token';
import {
  DAFF_SEARCH_REDUCERS,
  provideDaffSearchReducersFactory,
} from './reducers/token/reducers.token';

/**
 * Creates the search feature store.
 *
 * @param features Optional features, such as those exported by other packages as `withDaff*()`.
 */
export const provideDaffSearchState = (...features: Array<DaffSearchStateFeature>): EnvironmentProviders => makeEnvironmentProviders([
  provideState(DAFF_SEARCH_STORE_FEATURE_KEY, DAFF_SEARCH_REDUCERS),
  provideDaffSearchReducersFactory(() => daffComposeReducers([
    combineReducers(daffSearchReducers),
    ...inject(DAFF_SEARCH_EXTRA_REDUCERS),
  ])),
  ...daffProviderFeatureProviders(features),
]);

/**
 * Provides the search incremental effects and the search state config.
 * A feature for {@link provideDaffSearchState}.
 *
 * @example Providing search state with this feature
 * ```ts
 *  *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffSearchState(withDaffSearchIncremental({ incrementalResultLimit: 3 })),
 *   ],
 * };
 * ```
 */
export const withDaffSearchIncremental = (config: DaffSearchStateConfig = DAFF_SEARCH_STATE_CONFIG_DEFAULT): DaffSearchStateFeature => makeDaffSearchStateFeature([
  provideEffects(DaffSearchIncrementalEffects),
  provideDaffSearchStateConfig(config),
]);

/**
 * Provides the search incremental effects and the search state config.
 *
 * @deprecated in favor of {@link withDaffSearchIncremental}, passed to {@link provideDaffSearchState}: `provideDaffSearchState(withDaffSearchIncremental())`.
 */
export const provideDaffSearchIncrementalState = (config: DaffSearchStateConfig = DAFF_SEARCH_STATE_CONFIG_DEFAULT): EnvironmentProviders => provideDaffSearchState(withDaffSearchIncremental(config));

/**
 * Provides the search page effects.
 * A feature for {@link provideDaffSearchState}.
 *
 * @example Providing search state with this feature
 * ```ts
 *  *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffSearchState(withDaffSearchPage()),
 *   ],
 * };
 * ```
 */
export const withDaffSearchPage = (): DaffSearchStateFeature => makeDaffSearchStateFeature([
  provideEffects(DaffSearchPageEffects),
  daffProvideMarker(DAFF_SEARCH_PAGE_STATE_MARKER),
]);

/**
 * Provides the search page effects.
 *
 * @deprecated in favor of {@link withDaffSearchPage}, passed to {@link provideDaffSearchState}: `provideDaffSearchState(withDaffSearchPage())`.
 */
export const provideDaffSearchPageState = (): EnvironmentProviders => provideDaffSearchState(withDaffSearchPage());
