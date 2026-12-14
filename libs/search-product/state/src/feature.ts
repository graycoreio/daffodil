import {
  EnvironmentProviders,
  Provider,
} from '@angular/core';

import {
  daffMakeProviderFeature,
  DaffProviderFeature,
} from '@daffodil/core';

/**
 * An optional feature for {@link withDaffSearchProduct}, created with {@link makeDaffSearchProductStateFeature}.
 *
 * Other packages export functions that return these (named `withDaff*`), so
 * that they can extend the search product state without providing it a second time.
 */
export type DaffSearchProductStateFeature = DaffProviderFeature<'DaffSearchProductState'>;

/**
 * Creates a {@link DaffSearchProductStateFeature} that contributes the given providers.
 */
export const makeDaffSearchProductStateFeature = (providers: Array<Provider | EnvironmentProviders>): DaffSearchProductStateFeature =>
  daffMakeProviderFeature('DaffSearchProductState', providers);
