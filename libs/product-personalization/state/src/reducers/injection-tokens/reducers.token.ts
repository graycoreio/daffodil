import { ActionReducer } from '@ngrx/store';

import { createSingleInjectionToken } from '@daffodil/core';

import { DaffProductPersonalizationReducersState } from '../reducers-state.interface';

export const {
  /**
   * The reducer for the product personalization feature state.
   */
  token: DAFF_PRODUCT_PERSONALIZATION_REDUCERS,
  provider: provideDaffProductPersonalizationReducers,
  factoryProvider: provideDaffProductPersonalizationReducersFactory,
} = createSingleInjectionToken<ActionReducer<DaffProductPersonalizationReducersState>>(
  'DAFF_PRODUCT_PERSONALIZATION_REDUCERS',
);
