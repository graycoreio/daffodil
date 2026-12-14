import { EnvironmentProviders } from '@angular/core';
import { combineReducers } from '@ngrx/store';

import { daffAuthorizeNetProvideExtraReducers } from '@daffodil/authorizenet/state';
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
 * Registers customer Authorize.Net payments as an available payment processor with `@daffodil/payment/state`.
 *
 * A feature for {@link provideDaffPaymentState}, e.g. `provideDaffPaymentState(withDaffCustomerPaymentAuthorizeNetPayment())`.
 * Combine it with other features in that one call rather than providing the base state again.
 */
export const withDaffCustomerPaymentAuthorizeNetPayment = (): DaffPaymentStateFeature => makeDaffPaymentStateFeature([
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
]);

/**
 * Registers customer Authorize.Net payments as an available payment processor with `@daffodil/payment/state`.
 * Includes {@link provideDaffPaymentState}.
 * Calling this alongside other extensions of the same state provides that state more than once.
 *
 * @deprecated in favor of {@link withDaffCustomerPaymentAuthorizeNetPayment}, passed to {@link provideDaffPaymentState}: `provideDaffPaymentState(withDaffCustomerPaymentAuthorizeNetPayment())`.
 */
export const provideDaffCustomerPaymentAuthorizeNetPaymentState = (): EnvironmentProviders => provideDaffPaymentState(withDaffCustomerPaymentAuthorizeNetPayment());
