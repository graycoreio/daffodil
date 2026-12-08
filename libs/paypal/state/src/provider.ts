import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import {
  combineReducers,
  provideState,
} from '@ngrx/store';

import { daffComposeReducers } from '@daffodil/core/state';
import {
  DaffPaymentActions,
  daffPaymentProvideAvailableProcessors,
  daffPaymentProvideExtraReducers,
  daffPaymentReducerFactory,
  DaffPaymentReducerState,
  provideDaffPaymentState,
  DaffPaymentStateFeature,
  makeDaffPaymentStateFeature,
} from '@daffodil/payment/state';
import { DAFF_PAYPAL_PAYMENT_KIND } from '@daffodil/paypal';
import { DaffPaypalExpressPaymentDriver } from '@daffodil/paypal/driver';

import {
  DaffPaypalActions,
  DaffPaypalActionTypes,
} from './actions/paypal.actions';
import { DaffPaypalEffects } from './effects/paypal.effects';
import { daffPaypalPaymentReducer } from './reducers/payment/reducer';
import { daffPaypalReducers } from './reducers/paypal-reducers';
import { DAFF_PAYPAL_STORE_FEATURE_KEY } from './reducers/paypal-store-feature-key';

/**
 * Provides the `@daffodil/paypal/state` feature state and effects.
 */
export const provideDaffPaypalState = (): EnvironmentProviders => makeEnvironmentProviders([
  provideState(DAFF_PAYPAL_STORE_FEATURE_KEY, daffPaypalReducers),
  provideEffects(DaffPaypalEffects),
]);

/**
 * Registers paypal as an available payment processor with `@daffodil/payment/state`.
 *
 * A feature for {@link provideDaffPaymentState}.
 *
 * @example Providing payment state with this feature
 * ```ts
 * import { provideDaffPaymentState } from '@daffodil/payment/state';
 * import { withDaffPaypalPayment } from '@daffodil/paypal/state';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffPaymentState(withDaffPaypalPayment()),
 *   ],
 * };
 * ```
 */
export const withDaffPaypalPayment = (): DaffPaymentStateFeature => makeDaffPaymentStateFeature([
  ...daffPaymentProvideAvailableProcessors({
    kind: DAFF_PAYPAL_PAYMENT_KIND,
    driver: DaffPaypalExpressPaymentDriver,
    action: DaffPaypalActionTypes.ApplyPaymentAction,
  }),
  ...daffPaymentProvideExtraReducers(combineReducers({
    payment: daffComposeReducers<DaffPaymentReducerState, DaffPaypalActions | DaffPaymentActions>([daffPaymentReducerFactory([DaffPaypalActionTypes.ApplyPaymentAction]), daffPaypalPaymentReducer]),
  })),
]);

/**
 * Registers paypal as an available payment processor with `@daffodil/payment/state`.
 * Includes {@link provideDaffPaymentState}.
 * Calling this alongside other features of the same state provides that state more than once.
 *
 * @deprecated in favor of {@link withDaffPaypalPayment}, passed to {@link provideDaffPaymentState}: `provideDaffPaymentState(withDaffPaypalPayment())`.
 */
export const provideDaffPaypalPaymentState = (): EnvironmentProviders => provideDaffPaymentState(withDaffPaypalPayment());
