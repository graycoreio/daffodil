import {
  EnvironmentProviders,
  Provider,
} from '@angular/core';

import {
  daffMakeProviderFeature,
  DaffProviderFeature,
} from '@daffodil/core';

/**
 * An optional extension for {@link provideDaffSearchProductState} and {@link provideDaffSearchProductPageState}, created with {@link makeDaffSearchProductStateFeature}.
 *
 * Other packages export functions that return these (named `withDaff*`), so
 * that they can extend this state without providing it a second time.
 */
export type DaffSearchProductStateFeature = DaffProviderFeature<'DaffSearchProductState'>;

/**
 * Creates a {@link DaffSearchProductStateFeature} that contributes the given providers.
 */
export const makeDaffSearchProductStateFeature = (providers: Array<Provider | EnvironmentProviders>): DaffSearchProductStateFeature =>
  daffMakeProviderFeature('DaffSearchProductState', providers);
