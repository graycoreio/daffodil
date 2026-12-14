import { provideHttpClient } from '@angular/common/http';
import { importProvidersFrom } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';

import { DAFF_AUTH_UNAUTHENTICATED_HOOKS } from '@daffodil/auth/state';
import {
  DaffTestingCartDriverModule,
  provideDaffCartTestingDriver,
} from '@daffodil/cart/driver/testing';
import {
  DAFF_CART_EXTRA_REDUCERS,
  provideDaffCartState,
} from '@daffodil/cart/state';


import { DaffCartCustomerAuthEffects } from './effects/auth.effects';
import { DaffCartCustomerUnauthorizedEffects } from './effects/unauthorized.effects';
import {
  provideDaffCartCustomerState,
  withDaffCartCustomer,
} from './provider';

[
  { name: 'withDaffCartCustomer', providers: () => [provideHttpClient(), provideRouter([]), provideDaffCartTestingDriver(), provideDaffCartState(withDaffCartCustomer())]},
  { name: 'provideDaffCartCustomerState (deprecated)', providers: () => [provideDaffCartCustomerState()]},
].forEach(({ name, providers }) => {
  describe(`@daffodil/cart-customer/state | ${name}`, () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          provideStore(),
          provideEffects(),
          importProvidersFrom(DaffTestingCartDriverModule.forRoot()),
          ...providers(),
        ],
      });
    });

    it('should provide the effects', () => {
      expect(TestBed.inject(DaffCartCustomerAuthEffects)).toBeTruthy();
      expect(TestBed.inject(DaffCartCustomerUnauthorizedEffects)).toBeTruthy();
    });

    it('should provide the unauthenticated hook', () => {
      expect(TestBed.inject(DAFF_AUTH_UNAUTHENTICATED_HOOKS).length).toBeGreaterThan(0);
    });

    it('should provide the cart extra reducers', () => {
      expect(TestBed.inject(DAFF_CART_EXTRA_REDUCERS).length).toEqual(2);
    });
  });
});
