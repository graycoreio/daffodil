import { Provider } from '@angular/core';

import { createMultiInjectionToken } from '@daffodil/core';
import { DaffPersonalizationOptionBase } from '@daffodil/product-personalization';

import { MagentoProductPersonalizationOptionTransform } from '../interfaces/public_api';
import { MagentoCustomizableOptionBase } from '../models/public_api';

const {
  token: MAGENTO_PRODUCT_PERSONALIZATION_OPTION_TRANSFORMS,
  provider,
} = createMultiInjectionToken<MagentoProductPersonalizationOptionTransform<any, any>>('MAGENTO_PRODUCT_PERSONALIZATION_OPTION_TRANSFORMS');

/**
 * Provides transforms for {@link MAGENTO_PRODUCT_PERSONALIZATION_OPTION_TRANSFORMS}.
 * A transform registered later for the same `__typename` replaces an earlier one.
 *
 * ```ts
 * providers: [
 *   ...provideMagentoProductPersonalizationOptionTransforms({
 *     typename: 'CustomizableFileOption',
 *     transform: (option) => ({ ... }),
 *   }),
 * ]
 * ```
 */
export function provideMagentoProductPersonalizationOptionTransforms<
  T extends MagentoCustomizableOptionBase = MagentoCustomizableOptionBase,
  V extends DaffPersonalizationOptionBase = DaffPersonalizationOptionBase,
>(...transforms: Array<MagentoProductPersonalizationOptionTransform<T, V>>): Array<Provider> {
  return provider<MagentoProductPersonalizationOptionTransform<T, V>>(...transforms);
}

export {
  /**
   * The transforms that turn Magento customizable options into Daffodil personalization options, one per `__typename`.
   * Options with a `__typename` that has no transform are left out of the product's personalization.
   * The built-in transforms are registered by `provideDaffProductPersonalizationMagentoDriver`.
   */
  MAGENTO_PRODUCT_PERSONALIZATION_OPTION_TRANSFORMS,
};
