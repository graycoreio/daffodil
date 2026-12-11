import { ID } from '@daffodil/core';

import {
  DaffAppliedPersonalization,
  DaffPersonalizationInputBase,
  DaffPersonalizationOptionBase,
  DaffPersonalizationTypeMap,
  DaffPersonalizationValidationError,
  DaffPersonalizationValidationErrorCode,
} from '../models/public_api';

/**
 * The values that a shopper entered for a product's personalization options, keyed by option ID.
 */
export type DaffPersonalizationValues = Record<ID, unknown>;

const isEmpty = (typeMap: DaffPersonalizationTypeMap, option: DaffPersonalizationOptionBase, value: unknown): boolean =>
  value === undefined || value === null || (typeMap[option.type]?.isEmpty(value) ?? false);

/**
 * Validates the values entered for a set of personalization options.
 * Options whose type has no registered definition are only checked for being required.
 */
export const daffPersonalizationValidate = (
  typeMap: DaffPersonalizationTypeMap,
  options: Array<DaffPersonalizationOptionBase>,
  values: DaffPersonalizationValues,
): Array<DaffPersonalizationValidationError> =>
  options.reduce<Array<DaffPersonalizationValidationError>>((errors, option) => {
    const value = values[option.id];

    if (isEmpty(typeMap, option, value)) {
      return option.required
        ? [...errors, { optionId: option.id, code: DaffPersonalizationValidationErrorCode.Required }]
        : errors;
    }

    return [...errors, ...(typeMap[option.type]?.validate(option, value) ?? [])];
  }, []);

/**
 * Computes the total surcharge for the values entered for a set of personalization options.
 *
 * @param basePrice The product's price, used for percentage surcharges.
 */
export const daffPersonalizationPriceAdjustment = (
  typeMap: DaffPersonalizationTypeMap,
  options: Array<DaffPersonalizationOptionBase>,
  values: DaffPersonalizationValues,
  basePrice: number,
): number =>
  options.reduce((total, option) => {
    const value = values[option.id];

    return isEmpty(typeMap, option, value)
      ? total
      : total + (typeMap[option.type]?.priceAdjustment(option, value, basePrice) ?? 0);
  }, 0);

/**
 * Builds the personalization inputs for a cart item from the entered values.
 * Empty values are left out. The inputs are in the order of the options.
 */
export const daffPersonalizationBuildInputs = (
  typeMap: DaffPersonalizationTypeMap,
  options: Array<DaffPersonalizationOptionBase>,
  values: DaffPersonalizationValues,
): Array<DaffPersonalizationInputBase> =>
  options
    .filter((option) => !isEmpty(typeMap, option, values[option.id]))
    .map((option) => ({
      optionId: option.id,
      type: option.type,
      value: values[option.id],
    }));

/**
 * Builds the applied personalization display models for a set of inputs.
 * Inputs for unknown options or unregistered types are left out.
 *
 * @param basePrice The product's price, used for percentage surcharges.
 */
export const daffPersonalizationInputsToApplied = (
  typeMap: DaffPersonalizationTypeMap,
  options: Array<DaffPersonalizationOptionBase>,
  inputs: Array<DaffPersonalizationInputBase>,
  basePrice: number,
): Array<DaffAppliedPersonalization> =>
  inputs.reduce<Array<DaffAppliedPersonalization>>((acc, input) => {
    const option = options.find(({ id }) => id === input.optionId);
    const definition = option ? typeMap[option.type] : undefined;

    return definition
      ? [...acc, definition.toApplied(option, input.value, basePrice)]
      : acc;
  }, []);
