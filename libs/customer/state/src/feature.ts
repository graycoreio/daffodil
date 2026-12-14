import {
  EnvironmentProviders,
  Provider,
} from '@angular/core';

import {
  daffMakeProviderFeature,
  DaffProviderFeature,
} from '@daffodil/core';

/**
 * An optional extension for {@link provideDaffCustomerState}, created with {@link makeDaffCustomerStateFeature}.
 *
 * Other packages export functions that return these (named `withDaff*`), so
 * that they can extend this state without providing it a second time.
 */
export type DaffCustomerStateFeature = DaffProviderFeature<'DaffCustomerState'>;

/**
 * Creates a {@link DaffCustomerStateFeature} that contributes the given providers.
 */
export const makeDaffCustomerStateFeature = (providers: Array<Provider | EnvironmentProviders>): DaffCustomerStateFeature =>
  daffMakeProviderFeature('DaffCustomerState', providers);
