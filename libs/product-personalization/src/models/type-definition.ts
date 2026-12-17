import { DaffAppliedPersonalization } from './applied';
import { DaffPersonalizationOptionBase } from './option';
import { DaffPersonalizationValidationError } from './validation-error';

/**
 * The runtime behavior of a personalization type.
 * Register definitions with `provideDaffPersonalizationTypes` to add support for a custom type.
 */
export interface DaffPersonalizationTypeDefinition<
  O extends DaffPersonalizationOptionBase = DaffPersonalizationOptionBase,
  V = unknown,
> {
  /**
   * The option type that this definition handles.
   */
  type: O['type'];
  /**
   * Whether the value counts as not filled in. Used to check required options and to skip unset values.
   */
  isEmpty(value: V): boolean;
  /**
   * Validates a value that is not empty. Required checks are handled separately using {@link isEmpty}.
   */
  validate(option: O, value: V): Array<DaffPersonalizationValidationError>;
  /**
   * The surcharge for the value.
   *
   * @param basePrice The product's price, used for percentage surcharges.
   */
  priceAdjustment(option: O, value: V, basePrice: number): number;
  /**
   * Builds the display model for the value.
   */
  toApplied(option: O, value: V, basePrice: number): DaffAppliedPersonalization;
}

/**
 * Personalization type definitions indexed by type.
 */
export type DaffPersonalizationTypeMap = Record<string, DaffPersonalizationTypeDefinition>;
