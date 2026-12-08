/**
 * The personalization types that Daffodil supports out of the box.
 *
 * A type is defined by the shape of the value the shopper submits plus the shape of the option's values.
 * Rendering choices that share both shapes, such as a dropdown versus radio buttons, are a `display` hint on the option instead.
 *
 * Apps can add their own types. See {@link DaffPersonalizationOptionBase}.
 */
export enum DaffPersonalizationOptionType {
  /**
   * Free text, such as an engraving. The value is a `string`.
   */
  Text = 'text',
  /**
   * A single choice from a list. The value is the `ID` of the chosen value.
   */
  Select = 'select',
  /**
   * A single choice from a list of color or image swatches. The value is the `ID` of the chosen value.
   */
  Swatch = 'swatch',
  /**
   * Any number of choices from a list. The value is an `Array` of the chosen value `ID`s.
   */
  Multiselect = 'multiselect',
  /**
   * A date, a date and time, or a time. The value is an ISO-8601 `string`.
   */
  Date = 'date',
}
