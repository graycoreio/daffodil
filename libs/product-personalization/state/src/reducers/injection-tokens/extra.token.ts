import { ActionReducer } from '@ngrx/store';

import { createMultiInjectionToken } from '@daffodil/core';

import { DaffProductPersonalizationReducersState } from '../reducers-state.interface';

export const {
  /**
   * Extra reducers for the product personalization feature state. They run after the built-in reducers.
   */
  token: DAFF_PRODUCT_PERSONALIZATION_EXTRA_REDUCERS,

  /**
   * Provides extra reducers for {@link DAFF_PRODUCT_PERSONALIZATION_EXTRA_REDUCERS}.
   */
  provider: daffProductPersonalizationProvideExtraReducers,
} = createMultiInjectionToken<ActionReducer<DaffProductPersonalizationReducersState>>('DAFF_PRODUCT_PERSONALIZATION_EXTRA_REDUCERS');
