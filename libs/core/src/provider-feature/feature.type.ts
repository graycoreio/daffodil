import {
  EnvironmentProviders,
  Provider,
} from '@angular/core';

/**
 * An optional extension that can be passed to a specific provider function,
 * in the style of Angular's `provideRouter(routes, withX())`.
 *
 * Features let a package plug into another package's provider without that
 * provider being called more than once. Provider functions have no
 * NgModule-style dedupe, so an extension that nested its base provider would
 * register the base's multi-providers again each time it was used.
 *
 * `TTarget` names the provider function the feature belongs to, so a feature
 * for one provider cannot be passed to another.
 */
export interface DaffProviderFeature<TTarget extends string = string> {
  /**
   * The provider function this feature can be passed to.
   */
  readonly ɵtarget: TTarget;
  /**
   * The providers this feature contributes.
   */
  readonly ɵproviders: Array<Provider | EnvironmentProviders>;
}
