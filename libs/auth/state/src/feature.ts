import {
  EnvironmentProviders,
  Provider,
} from '@angular/core';

import {
  daffMakeProviderFeature,
  DaffProviderFeature,
} from '@daffodil/core';

/**
 * An optional feature for {@link provideDaffAuthState}, created with {@link makeDaffAuthStateFeature}.
 *
 * Other packages export functions that return these (named `withDaff*`), so
 * that they can extend this provider without providing it a second time.
 */
export type DaffAuthStateFeature = DaffProviderFeature<'DaffAuthState'>;

/**
 * Creates a {@link DaffAuthStateFeature} that contributes the given providers.
 */
export const makeDaffAuthStateFeature = (providers: Array<Provider | EnvironmentProviders>): DaffAuthStateFeature =>
  daffMakeProviderFeature('DaffAuthState', providers);
