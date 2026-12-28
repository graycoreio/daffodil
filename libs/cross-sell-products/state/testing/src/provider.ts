import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';

import { DaffCrossSellProductsFacade } from '@daffodil/cross-sell-products/state';

import { MockDaffCrossSellProductsFacade } from './mock-cross-sell-products.facade';

/**
 * Provides the mock cross-sell products facade in place of the real one.
 */
export const provideDaffCrossSellProductsStateTesting = (): EnvironmentProviders => makeEnvironmentProviders([
  { provide: DaffCrossSellProductsFacade, useExisting: MockDaffCrossSellProductsFacade },
]);
