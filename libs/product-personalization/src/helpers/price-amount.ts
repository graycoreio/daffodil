import {
  daffDivide,
  daffMultiply,
} from '@daffodil/core';

import {
  DaffPersonalizationPrice,
  DaffPersonalizationPriceType,
} from '../models/public_api';

/**
 * Computes the absolute surcharge for a personalization price.
 * Returns `0` when there is no price.
 *
 * @param basePrice The product's price, used for percentage surcharges.
 */
export const daffPersonalizationPriceAmount = (price: DaffPersonalizationPrice | undefined, basePrice: number): number => {
  if (!price) {
    return 0;
  }

  return price.type === DaffPersonalizationPriceType.Percent
    ? daffDivide(daffMultiply(basePrice ?? 0, price.amount), 100)
    : price.amount;
};
