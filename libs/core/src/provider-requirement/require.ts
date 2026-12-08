import {
  EnvironmentProviders,
  inject,
  isDevMode,
  provideEnvironmentInitializer,
} from '@angular/core';

import { DaffProviderMarker } from './marker';

/**
 * Where {@link daffRequireProviders} looks for the required providers.
 *
 * - `'injector'`: only the environment injector that the requiring provider is in.
 *   Use this when the requirer adds to the required provider's multi-providers,
 *   such as extra reducers. Multi-providers registered in a child injector hide the
 *   parent's, so the contribution only takes effect in the same injector.
 * - `'ancestors'`: that injector or any of its parents.
 *   Use this when the requirer only reads the required provider's state or services.
 */
export type DaffProviderRequirementScope = 'injector' | 'ancestors';

/**
 * Builds the message reported when `requirer` is missing some of its required providers.
 */
export const daffMissingProvidersMessage = (
  requirer: string,
  scope: DaffProviderRequirementScope,
  missing: ReadonlyArray<DaffProviderMarker>,
): string => {
  const names = missing.map(({ name }) => name).join(', ');
  return scope === 'injector'
    ? `${requirer} requires ${names} in the same injector, i.e. in the same providers array or on the same route. Add ${names} next to ${requirer}.`
    : `${requirer} requires ${names} in the same injector or a parent injector. Add ${names} next to ${requirer} or higher up, for example in your application config.`;
};

/**
 * Requires that the providers identified by `markers` are provided along with the
 * provider or feature this is included in, instead of including them a second time.
 *
 * Provider functions have no NgModule-style dedupe, so a provider that included its
 * dependencies would register them again every time it was used alongside them.
 * Requiring them instead leaves the app to provide each dependency once.
 *
 * The check runs when the injector is created. A missing provider throws in dev mode
 * and is logged with `console.error` in production.
 *
 * @param requirer How the requiring provider is called, for example `withDaffSearchProductComposite()`.
 * @param scope Where to look for the required providers. See {@link DaffProviderRequirementScope}.
 * @param markers The markers of the required providers, created with {@link daffCreateProviderMarker}.
 *
 * @example Requiring a provider in the same injector
 * ```ts
 * export const withMyFeature = () => makeDaffProductStateFeature([
 *   daffRequireProviders('withMyFeature()', 'injector', DAFF_PRODUCT_COMPOSITE_STATE_MARKER),
 *   ...daffProductProvideExtraReducers(myReducer),
 * ]);
 * ```
 */
export const daffRequireProviders = (
  requirer: string,
  scope: DaffProviderRequirementScope,
  ...markers: Array<DaffProviderMarker>
): EnvironmentProviders =>
  provideEnvironmentInitializer(() => {
    const missing = markers.filter(({ ɵtoken }) => !inject(ɵtoken, { optional: true, self: scope === 'injector' }));

    if (missing.length) {
      const message = daffMissingProvidersMessage(requirer, scope, missing);
      if (isDevMode()) {
        throw new Error(message);
      } else {
        console.error(message);
      }
    }
  });
