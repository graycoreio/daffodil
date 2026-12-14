import {
  EnvironmentProviders,
  Provider,
} from '@angular/core';

import {
  daffMakeProviderFeature,
  DaffProviderFeature,
} from '@daffodil/core';

/**
 * An optional feature for {@link provideDaffPaymentState}, created with {@link makeDaffPaymentStateFeature}.
 *
 * Other packages export functions that return these (named `withDaff*`), so
 * that they can extend this provider without providing it a second time.
 */
export type DaffPaymentStateFeature = DaffProviderFeature<'DaffPaymentState'>;

/**
 * Creates a {@link DaffPaymentStateFeature} that contributes the given providers.
 */
export const makeDaffPaymentStateFeature = (providers: Array<Provider | EnvironmentProviders>): DaffPaymentStateFeature =>
  daffMakeProviderFeature('DaffPaymentState', providers);
