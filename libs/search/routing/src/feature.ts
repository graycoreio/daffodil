import {
  EnvironmentProviders,
  Provider,
} from '@angular/core';

import {
  daffMakeProviderFeature,
  DaffProviderFeature,
} from '@daffodil/core';

/**
 * An optional feature for {@link provideDaffSearchRouting}, created with {@link makeDaffSearchRoutingFeature}.
 *
 * Other packages export functions that return these (named `withDaff*`), so
 * that they can extend this provider without providing it a second time.
 */
export type DaffSearchRoutingFeature = DaffProviderFeature<'DaffSearchRouting'>;

/**
 * Creates a {@link DaffSearchRoutingFeature} that contributes the given providers.
 */
export const makeDaffSearchRoutingFeature = (providers: Array<Provider | EnvironmentProviders>): DaffSearchRoutingFeature =>
  daffMakeProviderFeature('DaffSearchRouting', providers);
