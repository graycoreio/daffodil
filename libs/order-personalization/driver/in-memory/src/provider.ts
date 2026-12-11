import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';

import { DaffOrderItemFactory } from '@daffodil/order/testing';
import { DaffOptionallyPersonalizedOrderItemFactory } from '@daffodil/order-personalization/testing';

/**
 * Adds personalization to about a third of the order items of the in-memory order backend.
 */
export const provideDaffOrderPersonalizationInMemoryDriver = (): EnvironmentProviders => makeEnvironmentProviders([
  { provide: DaffOrderItemFactory, useExisting: DaffOptionallyPersonalizedOrderItemFactory },
]);
