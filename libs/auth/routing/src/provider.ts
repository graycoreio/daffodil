import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';
import {
  ActivatedRoute,
  Router,
} from '@angular/router';
import { provideEffects } from '@ngrx/effects';

import {
  DAFF_AUTH_UNAUTHENTICATED_HOOKS,
  DaffAuthStateFeature,
  makeDaffAuthStateFeature,
} from '@daffodil/auth/state';
import {
  daffProvideMarker,
  daffRequireProviders,
} from '@daffodil/core';

import {
  DAFF_AUTH_ROUTING_CONFIG,
  DaffAuthRoutingConfig,
  provideDaffAuthRoutingConfig,
} from './config/public_api';
import { DaffAuthRedirectEffects } from './effects/redirect.effects';
import {
  DaffAuthResetPasswordGuard,
  GuestOnlyGuard,
  MemberOnlyGuard,
} from './guards/public_api';
import { daffAuthRoutingRedirectUnauthenticatedHookFactory } from './helpers/public_api';
import { DAFF_AUTH_ROUTING_MARKER } from './marker';

/**
 * Provides the `@daffodil/auth/routing` guards and config.
 */
export const provideDaffAuthRouting = (config?: Partial<DaffAuthRoutingConfig>): EnvironmentProviders => makeEnvironmentProviders([
  daffProvideMarker(DAFF_AUTH_ROUTING_MARKER),
  DaffAuthResetPasswordGuard,
  MemberOnlyGuard,
  GuestOnlyGuard,
  provideDaffAuthRoutingConfig(config),
]);

/**
 * The auth routing redirect effects and unauthenticated hook.
 */
const daffAuthRoutingRedirectProviders = () => [
  provideEffects(
    DaffAuthRedirectEffects,
  ),
  {
    provide: DAFF_AUTH_UNAUTHENTICATED_HOOKS,
    multi: true,
    useFactory: () =>
      daffAuthRoutingRedirectUnauthenticatedHookFactory(
        inject(Router),
        inject(ActivatedRoute),
        inject(DAFF_AUTH_ROUTING_CONFIG),
      ),
  },
];

/**
 * Provides the `@daffodil/auth/routing` redirect effects and unauthenticated hook.
 * A feature for {@link provideDaffAuthState}.
 *
 * It reads the auth routing config, so it requires {@link provideDaffAuthRouting} in this injector or a parent.
 * Provide it in your application config. The unauthenticated hook it registers is only read from the root injector.
 *
 * @example Providing auth state with this feature
 * ```ts
 * import {
 *   provideDaffAuthRouting,
 *   withDaffAuthRoutingRedirect,
 * } from '@daffodil/auth/routing';
 * import { provideDaffAuthState } from '@daffodil/auth/state';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffAuthRouting(),
 *     provideDaffAuthState(withDaffAuthRoutingRedirect()),
 *   ],
 * };
 * ```
 */
export const withDaffAuthRoutingRedirect = (): DaffAuthStateFeature => makeDaffAuthStateFeature([
  daffRequireProviders('withDaffAuthRoutingRedirect()', 'ancestors', DAFF_AUTH_ROUTING_MARKER),
  ...daffAuthRoutingRedirectProviders(),
]);

/**
 * Provides the `@daffodil/auth/routing` redirect effects and unauthenticated hook.
 *
 * @deprecated in favor of {@link withDaffAuthRoutingRedirect}, passed to {@link provideDaffAuthState}: `provideDaffAuthState(withDaffAuthRoutingRedirect())`.
 */
export const provideDaffAuthRoutingRedirect = (): EnvironmentProviders => makeEnvironmentProviders(daffAuthRoutingRedirectProviders());
