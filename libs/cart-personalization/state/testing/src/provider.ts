import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';

import { DaffCartPersonalizationFacade } from '@daffodil/cart-personalization/state';

import { MockDaffCartPersonalizationFacade } from './mock-facade';

/**
 * Replaces {@link DaffCartPersonalizationFacade} with {@link MockDaffCartPersonalizationFacade}.
 */
export const provideDaffCartPersonalizationStateTesting = (): EnvironmentProviders => makeEnvironmentProviders([
  { provide: DaffCartPersonalizationFacade, useExisting: MockDaffCartPersonalizationFacade },
]);
