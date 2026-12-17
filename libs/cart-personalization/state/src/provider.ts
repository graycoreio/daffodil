import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';
import { META_REDUCERS } from '@ngrx/store';

import {
  DAFF_PERSONALIZATION_TYPES,
  daffPersonalizationTypeMap,
} from '@daffodil/product-personalization';

import { daffCartPersonalizationPendingAddMetaReducerFactory } from './reducers/public_api';

/**
 * Adds personalization to the cart state. Requires the cart state to be provided.
 *
 * It registers a root meta reducer, so provide it in the root injector.
 * Items being added show their personalization with the option labels and surcharges of the product,
 * when the product's personalization options are in the product state.
 */
export const provideDaffCartPersonalizationState = (): EnvironmentProviders => makeEnvironmentProviders([
  {
    provide: META_REDUCERS,
    useFactory: () => daffCartPersonalizationPendingAddMetaReducerFactory(daffPersonalizationTypeMap(inject(DAFF_PERSONALIZATION_TYPES))),
    multi: true,
  },
]);
