import { daffPersonalizationPriceAmount } from '../helpers/price-amount';
import {
  DaffDatePersonalizationMode,
  DaffDatePersonalizationOption,
  DaffPersonalizationOptionType,
  DaffPersonalizationTypeDefinition,
  DaffPersonalizationValidationErrorCode,
} from '../models/public_api';

const FORMATS: Record<DaffDatePersonalizationMode, RegExp> = {
  [DaffDatePersonalizationMode.Date]: /^\d{4}-\d{2}-\d{2}$/,
  [DaffDatePersonalizationMode.DateTime]: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/,
  [DaffDatePersonalizationMode.Time]: /^\d{2}:\d{2}(:\d{2})?$/,
};

/**
 * The built-in definition for {@link DaffPersonalizationOptionType.Date}.
 * Values are compared with `min` and `max` as strings, which works because the formats are fixed-width ISO-8601.
 */
export const daffDatePersonalizationType: DaffPersonalizationTypeDefinition<DaffDatePersonalizationOption, string> = {
  type: DaffPersonalizationOptionType.Date,
  isEmpty: (value) => typeof value !== 'string' || value === '',
  validate: (option, value) => {
    if (typeof value !== 'string' || !FORMATS[option.mode]?.test(value)) {
      return [{ optionId: option.id, code: DaffPersonalizationValidationErrorCode.InvalidValue }];
    }

    return (option.min && value < option.min) || (option.max && value > option.max)
      ? [{ optionId: option.id, code: DaffPersonalizationValidationErrorCode.OutOfRange }]
      : [];
  },
  priceAdjustment: (option, value, basePrice) => daffPersonalizationPriceAmount(option.price, basePrice),
  toApplied: (option, value, basePrice) => ({
    optionId: option.id,
    label: option.label,
    values: [{
      id: null,
      label: value,
      ...(option.price ? { price: daffPersonalizationPriceAmount(option.price, basePrice) } : {}),
    }],
  }),
};
