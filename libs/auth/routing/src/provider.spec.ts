import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import {
  provideStore,
  Store,
} from '@ngrx/store';

import { provideDaffAuthTestingDriver } from '@daffodil/auth/driver/testing';
import { DAFF_AUTH_ROUTING_CONFIG } from '@daffodil/auth/routing';
import {
  DAFF_AUTH_UNAUTHENTICATED_HOOKS,
  provideDaffAuthState,
} from '@daffodil/auth/state';
import { daffMissingProvidersMessage } from '@daffodil/core';

import { DaffAuthRedirectEffects } from './effects/redirect.effects';
import { DAFF_AUTH_ROUTING_MARKER } from './marker';
import {
  provideDaffAuthRouting,
  provideDaffAuthRoutingRedirect,
  withDaffAuthRoutingRedirect,
} from './provider';

describe('@daffodil/auth/routing | provideDaffAuthRouting', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideDaffAuthRouting({ logoutRedirectPath: '/logout' }),
      ],
    });
  });

  it('should merge the passed config with the default', () => {
    expect(TestBed.inject(DAFF_AUTH_ROUTING_CONFIG).logoutRedirectPath).toEqual('/logout');
    expect(TestBed.inject(DAFF_AUTH_ROUTING_CONFIG).redirectUrlParam).toEqual('redirect');
  });
});

describe('@daffodil/auth/routing | provideDaffAuthRoutingRedirect (deprecated)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideStore(),
        provideEffects(),
        provideDaffAuthRoutingRedirect(),
      ],
    });
  });

  it('should provide the redirect effects', () => {
    expect(TestBed.inject(DaffAuthRedirectEffects)).toBeTruthy();
  });

  it('should provide the unauthenticated hook', () => {
    expect(TestBed.inject(DAFF_AUTH_UNAUTHENTICATED_HOOKS).length).toEqual(1);
  });
});

describe('@daffodil/auth/routing | withDaffAuthRoutingRedirect', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([]),
        provideStore(),
        provideEffects(),
        provideDaffAuthTestingDriver(),
        provideDaffAuthRouting(),
        provideDaffAuthState(withDaffAuthRoutingRedirect()),
      ],
    });
  });

  it('should provide the redirect effects', () => {
    expect(TestBed.inject(DaffAuthRedirectEffects)).toBeTruthy();
  });

  it('should add its unauthenticated hook to the one auth state provides', () => {
    expect(TestBed.inject(DAFF_AUTH_UNAUTHENTICATED_HOOKS).length).toEqual(2);
  });
});

describe('@daffodil/auth/routing | withDaffAuthRoutingRedirect without provideDaffAuthRouting', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([]),
        provideStore(),
        provideEffects(),
        provideDaffAuthTestingDriver(),
        provideDaffAuthState(withDaffAuthRoutingRedirect()),
      ],
    });
  });

  it('should report that provideDaffAuthRouting is required', () => {
    expect(() => TestBed.inject(Store)).toThrowError(
      daffMissingProvidersMessage('withDaffAuthRoutingRedirect()', 'ancestors', [DAFF_AUTH_ROUTING_MARKER]),
    );
  });
});
