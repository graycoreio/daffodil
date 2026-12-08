import {
  EnvironmentProviders,
  Provider,
} from '@angular/core';

import {
  daffMakeProviderFeature,
  DaffProviderFeature,
} from '@daffodil/core';

/**
 * An optional feature for {@link provideDaffCartState}, created with {@link makeDaffCartStateFeature}.
 *
 * Other packages export functions that return these (named `withDaff*`), so
 * that they can extend this provider without providing it a second time.
 */
export type DaffCartStateFeature = DaffProviderFeature<'DaffCartState'>;

/**
 * Creates a {@link DaffCartStateFeature} that contributes the given providers.
 */
export const makeDaffCartStateFeature = (providers: Array<Provider | EnvironmentProviders>): DaffCartStateFeature =>
  daffMakeProviderFeature('DaffCartState', providers);
