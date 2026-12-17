import { ID } from '@daffodil/core';

import { daffPersonalizationPriceAmount } from '../helpers/price-amount';
import {
  DaffAppliedPersonalizationValue,
  DaffPersonalizationOptionBase,
  DaffPersonalizationOptionValue,
  DaffPersonalizationTypeDefinition,
  DaffPersonalizationValidationErrorCode,
} from '../models/public_api';

/**
 * A personalization option whose shopper chooses from a list of values.
 */
export interface DaffSelectLikePersonalizationOption<T extends string = string> extends DaffPersonalizationOptionBase<T> {
  values: Array<DaffPersonalizationOptionValue>;
}

const appliedValue = (value: DaffPersonalizationOptionValue, basePrice: number): DaffAppliedPersonalizationValue => ({
  id: value.id,
  label: value.label,
  ...(value.price ? { price: daffPersonalizationPriceAmount(value.price, basePrice) } : {}),
});

/**
 * Builds the type definition for a type whose value is the ID of one of the option's values.
 * Used by the built-in select and swatch types. Custom types with the same value shape can use it too.
 */
export const daffSingleChoicePersonalizationType = <T extends string, O extends DaffSelectLikePersonalizationOption<T>>(type: T): DaffPersonalizationTypeDefinition<O, ID> => ({
  type,
  isEmpty: (value) => value === null || value === undefined || value === '',
  validate: (option, value) =>
    option.values.some(({ id }) => id === value)
      ? []
      : [{ optionId: option.id, code: DaffPersonalizationValidationErrorCode.InvalidValue }],
  priceAdjustment: (option, value, basePrice) =>
    daffPersonalizationPriceAmount(option.values.find(({ id }) => id === value)?.price, basePrice),
  toApplied: (option, value, basePrice) => ({
    optionId: option.id,
    label: option.label,
    values: option.values.filter(({ id }) => id === value).map((v) => appliedValue(v, basePrice)),
  }),
});

/**
 * Builds the type definition for a type whose value is a list of the IDs of the option's values.
 * Used by the built-in multiselect type.
 */
export const daffMultipleChoicePersonalizationType = <T extends string, O extends DaffSelectLikePersonalizationOption<T> & { minSelections?: number; maxSelections?: number }>(type: T): DaffPersonalizationTypeDefinition<O, Array<ID>> => ({
  type,
  isEmpty: (value) => !Array.isArray(value) || value.length === 0,
  validate: (option, value) => {
    if (!Array.isArray(value) || value.some((v) => !option.values.some(({ id }) => id === v))) {
      return [{ optionId: option.id, code: DaffPersonalizationValidationErrorCode.InvalidValue }];
    }

    const unique = new Set(value).size;

    return [
      ...(option.minSelections !== undefined && unique < option.minSelections
        ? [{ optionId: option.id, code: DaffPersonalizationValidationErrorCode.MinSelections }]
        : []),
      ...(option.maxSelections !== undefined && unique > option.maxSelections
        ? [{ optionId: option.id, code: DaffPersonalizationValidationErrorCode.MaxSelections }]
        : []),
    ];
  },
  priceAdjustment: (option, value, basePrice) =>
    option.values
      .filter(({ id }) => value.includes(id))
      .reduce((acc, v) => acc + daffPersonalizationPriceAmount(v.price, basePrice), 0),
  toApplied: (option, value, basePrice) => ({
    optionId: option.id,
    label: option.label,
    values: option.values.filter(({ id }) => value.includes(id)).map((v) => appliedValue(v, basePrice)),
  }),
});
