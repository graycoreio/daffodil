import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';

import { DaffModelFactory } from '@daffodil/core/testing';
import { DaffPersonalizationOptionBase } from '@daffodil/product-personalization';

import {
  DaffDatePersonalizationOptionFactory,
  DaffMultiselectPersonalizationOptionFactory,
  DaffSelectPersonalizationOptionFactory,
  DaffSwatchPersonalizationOptionFactory,
  DaffTextPersonalizationOptionFactory,
} from './factories/public_api';
import { provideDaffPersonalizationOptionKindFactories } from './injection-tokens/public_api';

/**
 * Registers the built-in personalization option factories with {@link DaffPersonalizationOptionKindFactory}.
 */
export const provideDaffProductPersonalizationTesting = (): EnvironmentProviders => makeEnvironmentProviders([
  provideDaffPersonalizationOptionKindFactories<DaffModelFactory<DaffPersonalizationOptionBase>>(
    DaffTextPersonalizationOptionFactory,
    DaffSelectPersonalizationOptionFactory,
    DaffSwatchPersonalizationOptionFactory,
    DaffMultiselectPersonalizationOptionFactory,
    DaffDatePersonalizationOptionFactory,
  ),
]);
