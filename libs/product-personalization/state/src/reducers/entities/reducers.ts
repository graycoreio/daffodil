import { EntityState } from '@ngrx/entity';

import { daffProductPersonalizationEntitiesAdapter } from './adapter';
import { DaffProductPersonalizationEntity } from './entity';
import {
  DaffProductPersonalizationActions,
  DaffProductPersonalizationActionTypes,
} from '../../actions/public_api';

type EntitiesState = EntityState<DaffProductPersonalizationEntity>;

const initialState = (): EntitiesState => daffProductPersonalizationEntitiesAdapter().getInitialState();

/**
 * Sets an option value when {@link DaffProductPersonalizationApply} is dispatched.
 */
export function daffProductPersonalizationApplyReducer(state: EntitiesState = initialState(), action: DaffProductPersonalizationActions): EntitiesState {
  if (action.type !== DaffProductPersonalizationActionTypes.ProductPersonalizationApplyAction) {
    return state;
  }

  return daffProductPersonalizationEntitiesAdapter().upsertOne({
    id: action.productId,
    values: {
      ...state.entities[action.productId]?.values,
      [action.optionId]: action.value,
    },
  }, state);
}

/**
 * Clears an option value when {@link DaffProductPersonalizationRemove} is dispatched.
 */
export function daffProductPersonalizationRemoveReducer(state: EntitiesState = initialState(), action: DaffProductPersonalizationActions): EntitiesState {
  if (action.type !== DaffProductPersonalizationActionTypes.ProductPersonalizationRemoveAction || !state.entities[action.productId]) {
    return state;
  }

  const { [action.optionId]: removed, ...values } = state.entities[action.productId].values;

  return daffProductPersonalizationEntitiesAdapter().upsertOne({
    id: action.productId,
    values,
  }, state);
}

/**
 * Clears all of a product's values when {@link DaffProductPersonalizationReset} is dispatched.
 */
export function daffProductPersonalizationResetReducer(state: EntitiesState = initialState(), action: DaffProductPersonalizationActions): EntitiesState {
  if (action.type !== DaffProductPersonalizationActionTypes.ProductPersonalizationResetAction) {
    return state;
  }

  return daffProductPersonalizationEntitiesAdapter().removeOne(action.productId, state);
}
