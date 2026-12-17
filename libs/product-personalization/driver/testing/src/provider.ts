import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';

import { provideDaffProductExtraProductFactories } from '@daffodil/product/testing';
import {
  DaffProductPersonalizationExtraFactory,
  provideDaffProductPersonalizationTesting,
} from '@daffodil/product-personalization/testing';

/**
 * Adds personalization options to the products of the product testing driver.
 */
export const provideDaffProductPersonalizationTestingDriver = (): EnvironmentProviders => makeEnvironmentProviders([
  provideDaffProductPersonalizationTesting(),
  provideDaffProductExtraProductFactories(DaffProductPersonalizationExtraFactory),
]);
