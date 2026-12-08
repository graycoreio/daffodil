import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { combineReducers } from '@ngrx/store';
import { of } from 'rxjs';

import {
  DAFF_AUTH_UNAUTHENTICATED_HOOKS,
  DaffAuthUnauthenticatedHook,
} from '@daffodil/auth/state';
import { DaffCartStorageService } from '@daffodil/cart';
import {
  daffCartProvideExtraReducers,
  DaffCartStateFeature,
  makeDaffCartStateFeature,
} from '@daffodil/cart/state';
import { daffProviderFeatureProviders } from '@daffodil/core';

import { DaffCartCustomerAuthEffects } from './effects/auth.effects';
import { DaffCartCustomerUnauthorizedEffects } from './effects/unauthorized.effects';
import { daffCartCustomerLoginMutatingReducerMap } from './reducers/login-mutating';
import { daffCartCustomerUnauthenticatedReset } from './reducers/unauthenticated-reset';

/**
 * Provides the `@daffodil/cart-customer/state` effects, cart extra reducers, and auth unauthenticated hook.
 * A feature for {@link provideDaffCartState}.
 *
 * Provide it in your application config. The auth unauthenticated hook it registers is only read from the root injector.
 *
 * @example Providing cart state with this feature
 * ```ts
 * import { provideDaffCartState } from '@daffodil/cart/state';
 * import { withDaffCartCustomer } from '@daffodil/cart-customer/state';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffCartState(withDaffCartCustomer()),
 *   ],
 * };
 * ```
 */
export const withDaffCartCustomer = (): DaffCartStateFeature => makeDaffCartStateFeature([
  provideEffects(
    DaffCartCustomerAuthEffects,
    DaffCartCustomerUnauthorizedEffects,
  ),
  {
    provide: DAFF_AUTH_UNAUTHENTICATED_HOOKS,
    useFactory: () => {
      const storage = inject(DaffCartStorageService);
      const hook: DaffAuthUnauthenticatedHook = () => {
        try {
          return of(storage.removeCartId());
        } catch {
          return of(null);
        }
      };

      return hook;
    },
    multi: true,
  },
  daffCartProvideExtraReducers(
    daffCartCustomerUnauthenticatedReset,
    combineReducers(daffCartCustomerLoginMutatingReducerMap),
  ),
]);

/**
 * Provides the `@daffodil/cart-customer/state` effects, cart extra reducers, and auth unauthenticated hook.
 *
 * @deprecated in favor of {@link withDaffCartCustomer}, passed to {@link provideDaffCartState}: `provideDaffCartState(withDaffCartCustomer())`.
 */
export const provideDaffCartCustomerState = (): EnvironmentProviders => makeEnvironmentProviders(daffProviderFeatureProviders([withDaffCartCustomer()]));
