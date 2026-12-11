import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';

import { DaffProductPersonalizationFacade } from '@daffodil/product-personalization/state';

import { MockDaffProductPersonalizationFacade } from './mock-facade';

/**
 * Replaces {@link DaffProductPersonalizationFacade} with {@link MockDaffProductPersonalizationFacade}.
 */
export const provideDaffProductPersonalizationStateTesting = (): EnvironmentProviders => makeEnvironmentProviders([
  { provide: DaffProductPersonalizationFacade, useExisting: MockDaffProductPersonalizationFacade },
]);
