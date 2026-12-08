import { ID } from '@daffodil/core';

import { DaffPersonalizationOptionType } from './option-type.enum';

/**
 * The value that the shopper submitted for one personalization option.
 */
export interface DaffPersonalizationInputBase<T extends string = string, V = unknown> {
  optionId: ID;
  type: T;
  value: V;
}

export type DaffTextPersonalizationInput = DaffPersonalizationInputBase<DaffPersonalizationOptionType.Text, string>;
export type DaffSelectPersonalizationInput = DaffPersonalizationInputBase<DaffPersonalizationOptionType.Select, ID>;
export type DaffSwatchPersonalizationInput = DaffPersonalizationInputBase<DaffPersonalizationOptionType.Swatch, ID>;
export type DaffMultiselectPersonalizationInput = DaffPersonalizationInputBase<DaffPersonalizationOptionType.Multiselect, Array<ID>>;
export type DaffDatePersonalizationInput = DaffPersonalizationInputBase<DaffPersonalizationOptionType.Date, string>;

/**
 * The inputs for the personalization types that Daffodil supports out of the box.
 */
export type DaffPersonalizationInput =
  | DaffTextPersonalizationInput
  | DaffSelectPersonalizationInput
  | DaffSwatchPersonalizationInput
  | DaffMultiselectPersonalizationInput
  | DaffDatePersonalizationInput;
