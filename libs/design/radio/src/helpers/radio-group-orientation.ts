/**
 * The available orientations for a radio group.
 *
 * | Orientation | Description |
 * | -- | -- |
 * | `vertical` | Stacks radios from top to bottom. This is the default orientation. |
 * | `horizontal` | Places radios side-by-side. Radios that don't fit wrap onto the next line. |
 */
export type DaffRadioGroupOrientation = 'vertical' | 'horizontal';

/**
 * Enum for representing the available radio group orientations.
 * See {@link DaffRadioGroupOrientation} for descriptions of each orientation.
 */
export enum DaffRadioGroupOrientationEnum {
  Vertical = 'vertical',
  Horizontal = 'horizontal',
}
