import {
  createEntityAdapter,
  EntityAdapter,
} from '@ngrx/entity';

import { DaffProductPersonalizationEntity } from './entity';

let adapter: EntityAdapter<DaffProductPersonalizationEntity>;

/**
 * Returns the entity adapter for the product personalization entities.
 */
export const daffProductPersonalizationEntitiesAdapter = (): EntityAdapter<DaffProductPersonalizationEntity> =>
  adapter = adapter || createEntityAdapter<DaffProductPersonalizationEntity>();
