import { daffArrayToDict } from '@daffodil/core';

import {
  DaffPersonalizationTypeDefinition,
  DaffPersonalizationTypeMap,
} from '../models/public_api';

/**
 * Indexes personalization type definitions by type.
 * When a type is in the list more than once, the last definition wins.
 *
 * ```ts
 * const typeMap = daffPersonalizationTypeMap(inject(DAFF_PERSONALIZATION_TYPES));
 * ```
 */
export const daffPersonalizationTypeMap = (types: Array<DaffPersonalizationTypeDefinition<any, any>>): DaffPersonalizationTypeMap =>
  daffArrayToDict(types, ({ type }) => type);
