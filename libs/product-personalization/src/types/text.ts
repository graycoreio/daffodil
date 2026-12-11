import { daffPersonalizationPriceAmount } from '../helpers/price-amount';
import {
  DaffPersonalizationOptionType,
  DaffPersonalizationTypeDefinition,
  DaffPersonalizationValidationErrorCode,
  DaffTextPersonalizationOption,
} from '../models/public_api';

/**
 * The built-in definition for {@link DaffPersonalizationOptionType.Text}.
 * Text made only of whitespace counts as empty.
 */
export const daffTextPersonalizationType: DaffPersonalizationTypeDefinition<DaffTextPersonalizationOption, string> = {
  type: DaffPersonalizationOptionType.Text,
  isEmpty: (value) => typeof value !== 'string' || value.trim() === '',
  validate: (option, value) => {
    if (typeof value !== 'string') {
      return [{ optionId: option.id, code: DaffPersonalizationValidationErrorCode.InvalidValue }];
    }

    return option.maxLength && value.length > option.maxLength
      ? [{ optionId: option.id, code: DaffPersonalizationValidationErrorCode.MaxLength }]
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
