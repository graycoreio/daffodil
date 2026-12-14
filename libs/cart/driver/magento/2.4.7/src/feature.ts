import {
  EnvironmentProviders,
  Provider,
} from '@angular/core';

import {
  daffMakeProviderFeature,
  DaffProviderFeature,
} from '@daffodil/core';

/**
 * An optional feature for {@link provideDaffCartMagentoDriver}, created with {@link makeMagentoCartDriverFeature}.
 *
 * Other packages export functions that return these (named `withMagento*`), so
 * that they can extend this driver without providing it a second time.
 */
export type MagentoCartDriverFeature = DaffProviderFeature<'MagentoCartDriver'>;

/**
 * Creates a {@link MagentoCartDriverFeature} that contributes the given providers.
 */
export const makeMagentoCartDriverFeature = (providers: Array<Provider | EnvironmentProviders>): MagentoCartDriverFeature =>
  daffMakeProviderFeature('MagentoCartDriver', providers);
