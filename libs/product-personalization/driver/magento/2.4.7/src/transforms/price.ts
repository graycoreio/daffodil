import {
  DaffPersonalizationPrice,
  DaffPersonalizationPriceType,
} from '@daffodil/product-personalization';

import {
  MagentoCustomizableOptionPrice,
  MagentoCustomizableOptionPriceType,
} from '../models/public_api';

/**
 * Transforms a Magento customizable option price. Returns `undefined` when there is no surcharge.
 * Magento's `DYNAMIC` price type only applies to bundles, so it is treated as fixed.
 */
export const magentoProductPersonalizationTransformPrice = (value: MagentoCustomizableOptionPrice): DaffPersonalizationPrice | undefined =>
  value?.price
    ? {
      amount: value.price,
      type: value.price_type === MagentoCustomizableOptionPriceType.Percent
        ? DaffPersonalizationPriceType.Percent
        : DaffPersonalizationPriceType.Fixed,
    }
    : undefined;
