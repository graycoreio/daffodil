import { daffDatePersonalizationType } from './date';
import { daffMultiselectPersonalizationType } from './multiselect';
import { daffSelectPersonalizationType } from './select';
import { daffSwatchPersonalizationType } from './swatch';
import { daffTextPersonalizationType } from './text';
import { DaffPersonalizationTypeDefinition } from '../models/public_api';

/**
 * The definitions of the personalization types that Daffodil supports out of the box.
 */
export const DAFF_PERSONALIZATION_BUILT_IN_TYPES: Array<DaffPersonalizationTypeDefinition<any, any>> = [
  daffTextPersonalizationType,
  daffSelectPersonalizationType,
  daffSwatchPersonalizationType,
  daffMultiselectPersonalizationType,
  daffDatePersonalizationType,
];
