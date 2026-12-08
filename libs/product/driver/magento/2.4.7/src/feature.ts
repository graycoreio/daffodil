import {
  EnvironmentProviders,
  Provider,
} from '@angular/core';

import {
  daffMakeProviderFeature,
  DaffProviderFeature,
} from '@daffodil/core';

/**
 * An optional feature for {@link provideDaffProductMagentoDriver}, created with {@link makeMagentoProductDriverFeature}.
 *
 * Other packages export functions that return these (named `withMagento*`), so
 * that they can extend this driver without providing it a second time.
 */
export type MagentoProductDriverFeature = DaffProviderFeature<'MagentoProductDriver'>;

/**
 * Creates a {@link MagentoProductDriverFeature} that contributes the given providers.
 */
export const makeMagentoProductDriverFeature = (providers: Array<Provider | EnvironmentProviders>): MagentoProductDriverFeature =>
  daffMakeProviderFeature('MagentoProductDriver', providers);
