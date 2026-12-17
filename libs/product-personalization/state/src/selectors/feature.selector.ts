import {
  createFeatureSelector,
  defaultMemoize,
  MemoizedSelector,
} from '@ngrx/store';

import { DAFF_PRODUCT_PERSONALIZATION_STORE_FEATURE_KEY } from '../reducers/feature-key';
import { DaffProductPersonalizationReducersState } from '../reducers/reducers-state.interface';

export interface DaffProductPersonalizationFeatureMemoizedSelector {
  selectProductPersonalizationState: MemoizedSelector<Record<string, any>, DaffProductPersonalizationReducersState>;
}

export const getDaffProductPersonalizationFeatureSelector: () => DaffProductPersonalizationFeatureMemoizedSelector = defaultMemoize(() => ({
  selectProductPersonalizationState: createFeatureSelector<DaffProductPersonalizationReducersState>(DAFF_PRODUCT_PERSONALIZATION_STORE_FEATURE_KEY),
})).memoized;
