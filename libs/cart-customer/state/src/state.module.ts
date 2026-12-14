import {
  NgModule,
  inject,
} from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { combineReducers } from '@ngrx/store';
import { of } from 'rxjs';

import {
  DAFF_AUTH_UNAUTHENTICATED_HOOKS,
  DaffAuthUnauthenticatedHook,
} from '@daffodil/auth/state';
import { DaffCartStorageService } from '@daffodil/cart';
import { daffCartProvideExtraReducers } from '@daffodil/cart/state';

import { DaffCartCustomerAuthEffects } from './effects/auth.effects';
import { DaffCartCustomerUnauthorizedEffects } from './effects/unauthorized.effects';
import { daffCartCustomerLoginMutatingReducerMap } from './reducers/login-mutating';
import { daffCartCustomerUnauthenticatedReset } from './reducers/unauthenticated-reset';

/**
 * @deprecated in favor of {@link withDaffCartCustomer}, passed to {@link provideDaffCartState}: `provideDaffCartState(withDaffCartCustomer())`. Deprecated in version 0.95.0. Will be removed in version 0.98.0.
 */
@NgModule({
  imports: [
    EffectsModule.forFeature([
      DaffCartCustomerAuthEffects,
      DaffCartCustomerUnauthorizedEffects,
    ]),
  ],
  providers: [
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
  ],
})
export class DaffCartCustomerStateModule {}
