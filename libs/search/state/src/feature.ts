import {
  EnvironmentProviders,
  Provider,
} from '@angular/core';

import {
  daffMakeProviderFeature,
  DaffProviderFeature,
} from '@daffodil/core';

/**
 * An optional feature for {@link provideDaffSearchState}, created with {@link makeDaffSearchStateFeature}.
 *
 * Other packages export functions that return these (named `withDaff*`), so
 * that they can extend this provider without providing it a second time.
 */
export type DaffSearchStateFeature = DaffProviderFeature<'DaffSearchState'>;

/**
 * Creates a {@link DaffSearchStateFeature} that contributes the given providers.
 */
export const makeDaffSearchStateFeature = (providers: Array<Provider | EnvironmentProviders>): DaffSearchStateFeature =>
  daffMakeProviderFeature('DaffSearchState', providers);
