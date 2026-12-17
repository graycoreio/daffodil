import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';

import { provideDaffProductExtraProductFactories } from '@daffodil/product/testing';
import {
  DAFF_PERSONALIZATION_BUILT_IN_TYPES,
  provideDaffPersonalizationTypes,
} from '@daffodil/product-personalization';
import {
  DaffProductPersonalizationExtraFactory,
  provideDaffProductPersonalizationTesting,
} from '@daffodil/product-personalization/testing';

/**
 * Adds personalization options to about a third of the products of the in-memory product backend
 * and registers the built-in personalization types.
 */
export const provideDaffProductPersonalizationInMemoryDriver = (): EnvironmentProviders => makeEnvironmentProviders([
  provideDaffProductPersonalizationTesting(),
  provideDaffProductExtraProductFactories(DaffProductPersonalizationExtraFactory),
  ...provideDaffPersonalizationTypes(...DAFF_PERSONALIZATION_BUILT_IN_TYPES),
]);
