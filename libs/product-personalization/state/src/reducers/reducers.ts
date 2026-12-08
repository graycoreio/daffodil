import {
  ActionReducer,
  ActionReducerMap,
} from '@ngrx/store';

import { daffComposeReducers } from '@daffodil/core/state';

import {
  daffProductPersonalizationApplyReducer,
  daffProductPersonalizationRemoveReducer,
  daffProductPersonalizationResetReducer,
} from './entities/reducers';
import { DaffProductPersonalizationReducersState } from './reducers-state.interface';

export const daffProductPersonalizationReducers: ActionReducerMap<DaffProductPersonalizationReducersState> = {
  productPersonalizations: daffComposeReducers(<Array<ActionReducer<any>>>[
    daffProductPersonalizationApplyReducer,
    daffProductPersonalizationRemoveReducer,
    daffProductPersonalizationResetReducer,
  ]),
};
