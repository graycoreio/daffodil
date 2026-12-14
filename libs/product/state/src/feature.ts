import {
  EnvironmentProviders,
  Provider,
} from '@angular/core';

import {
  daffMakeProviderFeature,
  DaffProviderFeature,
} from '@daffodil/core';

/**
 * An optional feature for {@link provideDaffProductState}, created with {@link makeDaffProductStateFeature}.
 *
 * Other packages export functions that return these (named `withDaff*`), so
 * that they can extend this provider without providing it a second time.
 */
export type DaffProductStateFeature = DaffProviderFeature<'DaffProductState'>;

/**
 * Creates a {@link DaffProductStateFeature} that contributes the given providers.
 */
export const makeDaffProductStateFeature = (providers: Array<Provider | EnvironmentProviders>): DaffProductStateFeature =>
  daffMakeProviderFeature('DaffProductState', providers);
