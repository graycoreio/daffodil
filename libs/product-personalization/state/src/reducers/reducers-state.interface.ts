import { EntityState } from '@ngrx/entity';

import { DaffProduct } from '@daffodil/product';
import { DaffProductStateRootSlice } from '@daffodil/product/state';

import { DaffProductPersonalizationEntity } from './entities/entity';
import { DAFF_PRODUCT_PERSONALIZATION_STORE_FEATURE_KEY } from './feature-key';

export interface DaffProductPersonalizationReducersState {
  productPersonalizations: EntityState<DaffProductPersonalizationEntity>;
}

export interface DaffProductPersonalizationStateRootSlice<T extends DaffProduct = DaffProduct> extends DaffProductStateRootSlice<T> {
  [DAFF_PRODUCT_PERSONALIZATION_STORE_FEATURE_KEY]: DaffProductPersonalizationReducersState;
}
