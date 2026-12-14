import {
  EnvironmentProviders,
  Provider,
} from '@angular/core';

import { DaffProviderFeature } from './feature.type';

/**
 * Creates a {@link DaffProviderFeature} for the provider function identified by `target`.
 */
export const daffMakeProviderFeature = <TTarget extends string>(
  target: TTarget,
  providers: Array<Provider | EnvironmentProviders>,
): DaffProviderFeature<TTarget> => ({
  ɵtarget: target,
  ɵproviders: providers,
});

/**
 * Flattens a list of {@link DaffProviderFeature}s into the providers they contribute.
 */
export const daffProviderFeatureProviders = (
  features: ReadonlyArray<DaffProviderFeature>,
): Array<Provider | EnvironmentProviders> => features.flatMap(({ ɵproviders }) => ɵproviders);
