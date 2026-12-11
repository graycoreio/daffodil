import { ID } from '@daffodil/core';

/**
 * One value of an applied personalization.
 */
export interface DaffAppliedPersonalizationValue {
  /**
   * The ID of the chosen value for select-like types. `null` for entered values such as text.
   */
  id: ID | null;
  /**
   * The display text: the entered text, the chosen value's label, or the date.
   */
  label: string;
  /**
   * The absolute surcharge applied for this value.
   */
  price?: number;
}

/**
 * The personalization applied to a cart item or order item, as label/value pairs for display.
 */
export interface DaffAppliedPersonalization {
  /**
   * The ID of the personalization option. `null` when the platform does not report it.
   */
  optionId: ID | null;
  label: string;
  values: Array<DaffAppliedPersonalizationValue>;
}
