import { EnvironmentProviders } from '@angular/core';
import { combineReducers } from '@ngrx/store';

import {
  daffAuthorizeNetProvideExtraReducers,
  DAFF_AUTHORIZENET_STATE_MARKER,
} from '@daffodil/authorizenet/state';
import { daffRequireProviders } from '@daffodil/core';
import { DAFF_CUSTOMER_PAYMENT_AUTHORIZENET_PAYMENT_KIND } from '@daffodil/customer-payment-authorizenet';
import { DaffCustomerPaymentAuthorizeNetPaymentDriver } from '@daffodil/customer-payment-authorizenet/driver';
import {
  daffPaymentProvideAvailableProcessors,
  daffPaymentProvideExtraReducers,
  daffPaymentReducerFactory,
  provideDaffPaymentState,
  DaffPaymentStateFeature,
  makeDaffPaymentStateFeature,
} from '@daffodil/payment/state';

import { DaffCustomerPaymentAuthorizeNetActionTypes } from './actions/payment.actions';
import { daffCustomerPaymentAuthorizenetReducer } from './reducers/authorizenet.reducer';

/**
 * The providers shared by {@link withDaffCustomerPaymentAuthorizeNetPayment} and the deprecated
 * {@link provideDaffCustomerPaymentAuthorizeNetPaymentState}, which does not check its requirements.
 */
const daffCustomerPaymentAuthorizeNetPaymentProviders = () => [
  daffPaymentProvideAvailableProcessors({
    kind: DAFF_CUSTOMER_PAYMENT_AUTHORIZENET_PAYMENT_KIND,
    action: DaffCustomerPaymentAuthorizeNetActionTypes.ApplyPaymentAction,
    driver: DaffCustomerPaymentAuthorizeNetPaymentDriver,
  }),
  ...daffPaymentProvideExtraReducers(combineReducers({
    payment: daffPaymentReducerFactory([DaffCustomerPaymentAuthorizeNetActionTypes.ApplyPaymentAction]),
  })),
  ...daffAuthorizeNetProvideExtraReducers(combineReducers({
    authorizeNet: daffCustomerPaymentAuthorizenetReducer,
  })),
];

/**
 * Registers customer Authorize.Net payments as an available payment processor with `@daffodil/payment/state`.
 * A feature for {@link provideDaffPaymentState}.
 *
 * It also adds to the Authorize.Net state, so it requires {@link provideDaffAuthorizeNetState} in the same injector.
 *
 * @example Providing payment state with this feature
 * ```ts
 * import { provideDaffAuthorizeNetState } from '@daffodil/authorizenet/state';
 * import { withDaffCustomerPaymentAuthorizeNetPayment } from '@daffodil/customer-payment-authorizenet/state';
 * import { provideDaffPaymentState } from '@daffodil/payment/state';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffAuthorizeNetState(),
 *     provideDaffPaymentState(withDaffCustomerPaymentAuthorizeNetPayment()),
 *   ],
 * };
 * ```
 */
export const withDaffCustomerPaymentAuthorizeNetPayment = (): DaffPaymentStateFeature => makeDaffPaymentStateFeature([
  daffRequireProviders('withDaffCustomerPaymentAuthorizeNetPayment()', 'injector', DAFF_AUTHORIZENET_STATE_MARKER),
  ...daffCustomerPaymentAuthorizeNetPaymentProviders(),
]);

/**
 * Registers customer Authorize.Net payments as an available payment processor with `@daffodil/payment/state`.
 * Includes {@link provideDaffPaymentState}.
 *
 * @deprecated in favor of {@link withDaffCustomerPaymentAuthorizeNetPayment}, passed to {@link provideDaffPaymentState}: `provideDaffPaymentState(withDaffCustomerPaymentAuthorizeNetPayment())`.
 */
export const provideDaffCustomerPaymentAuthorizeNetPaymentState = (): EnvironmentProviders =>
  provideDaffPaymentState(makeDaffPaymentStateFeature(daffCustomerPaymentAuthorizeNetPaymentProviders()));
