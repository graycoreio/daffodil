import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';

import { DaffOrderPersonalizationFacade } from '@daffodil/order-personalization/state';

import { MockDaffOrderPersonalizationFacade } from './mock-facade';

/**
 * Replaces {@link DaffOrderPersonalizationFacade} with {@link MockDaffOrderPersonalizationFacade}.
 */
export const provideDaffOrderPersonalizationStateTesting = (): EnvironmentProviders => makeEnvironmentProviders([
  { provide: DaffOrderPersonalizationFacade, useExisting: MockDaffOrderPersonalizationFacade },
]);
