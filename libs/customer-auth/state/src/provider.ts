import { EnvironmentProviders } from '@angular/core';
import { combineReducers } from '@ngrx/store';

import {
  daffCustomerProvideExtraReducers,
  provideDaffCustomerState,
  DaffCustomerStateFeature,
  makeDaffCustomerStateFeature,
} from '@daffodil/customer/state';

import { daffCustomerAuthReducerMap } from './reducers/public_api';

/**
 * Provides the `@daffodil/customer-auth/state` extra reducers for the customer state.
 *
 * A feature for {@link provideDaffCustomerState}.
 *
 * @example Providing customer state with this feature
 * ```ts
 * import { withDaffCustomerAuth } from '@daffodil/customer-auth/state';
 * import { provideDaffCustomerState } from '@daffodil/customer/state';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffCustomerState(withDaffCustomerAuth()),
 *   ],
 * };
 * ```
 */
export const withDaffCustomerAuth = (): DaffCustomerStateFeature => makeDaffCustomerStateFeature([
  ...daffCustomerProvideExtraReducers(combineReducers(daffCustomerAuthReducerMap)),
]);

/**
 * Provides the `@daffodil/customer-auth/state` extra reducers for the customer state.
 * Includes {@link provideDaffCustomerState}.
 * Calling this alongside other features of the same state provides that state more than once.
 *
 * @deprecated in favor of {@link withDaffCustomerAuth}, passed to {@link provideDaffCustomerState}: `provideDaffCustomerState(withDaffCustomerAuth())`.
 */
export const provideDaffCustomerAuthState = (): EnvironmentProviders => provideDaffCustomerState(withDaffCustomerAuth());
